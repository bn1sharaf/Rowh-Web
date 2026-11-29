"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAction } from "@/lib/auth";
import { slugify } from "@/lib/format";
import type { ActionResult } from "@/components/admin/forms";
import { fail, ok, refreshStore } from "./util";

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "اكتبي اسم المنتج").max(120),
  slug: z.string().trim().max(90).optional().default(""),
  shortDescription: z.string().trim().max(300).default(""),
  description: z.string().trim().max(5000).default(""),
  specs: z.array(z.object({ label: z.string().trim().max(60), value: z.string().trim().max(200) })).max(20).default([]),
  price: z.number().min(0, "السعر غير صحيح").max(100000),
  salePrice: z.number().min(0).max(100000).nullable(),
  sku: z.string().trim().max(60).nullable(),
  stock: z.number().int().min(0).max(100000),
  lowStockThreshold: z.number().int().min(0).max(1000),
  featured: z.boolean(),
  active: z.boolean(),
  isNew: z.boolean(),
  embroideryEnabled: z.boolean(),
  embroideryPrice: z.number().min(0).max(10000),
  embroideryMaxLength: z.number().int().min(2).max(60),
  embroideryInstructions: z.string().trim().max(400).default(""),
  prepDays: z.number().int().min(0).max(60),
  seoTitle: z.string().trim().max(90).nullable(),
  seoDescription: z.string().trim().max(200).nullable(),
  keywords: z.string().trim().max(300).nullable(),
  categoryIds: z.array(z.string()).max(20),
  images: z.array(z.object({ url: z.string().max(300).regex(/^(\/uploads\/|\/media\/|https:\/\/)/, "رابط صورة غير صالح"), alt: z.string().trim().max(160).default("") })).max(15),
  variants: z.array(z.object({ id: z.string().optional(), name: z.string().trim().min(1, "اسم اللون مطلوب").max(40), colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable(), priceDelta: z.number().min(-10000).max(10000), stock: z.number().int().min(0).max(100000), sku: z.string().trim().max(60).nullable(), active: z.boolean() })).max(20),
});
export type ProductPayload = z.infer<typeof productSchema>;

export async function saveProduct(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("products");
    const parsed = productSchema.safeParse(JSON.parse(String(fd.get("payload") ?? "{}")));
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };
    const p = parsed.data;
    if (p.salePrice != null && p.salePrice >= p.price) return { ok: false, error: "سعر الخصم يجب أن يكون أقل من السعر الأصلي" };
    const slug = slugify(p.slug || p.name) || `product-${Date.now()}`;
    const data = {
      name: p.name, slug, shortDescription: p.shortDescription, description: p.description, specs: JSON.stringify(p.specs.filter((s) => s.label && s.value)),
      price: p.price, salePrice: p.salePrice || null, sku: p.sku || null, lowStockThreshold: p.lowStockThreshold, featured: p.featured, active: p.active, isNew: p.isNew,
      embroideryEnabled: p.embroideryEnabled, embroideryPrice: p.embroideryPrice, embroideryMaxLength: p.embroideryMaxLength, embroideryInstructions: p.embroideryInstructions, prepDays: p.prepDays,
      seoTitle: p.seoTitle || null, seoDescription: p.seoDescription || null, keywords: p.keywords || null,
    };
    const images = p.images.map((im, i) => ({ url: im.url, alt: im.alt, sortOrder: i }));

    const id = await db.$transaction(async (tx) => {
      let productId = p.id;
      if (productId) {
        const before = await tx.product.findUniqueOrThrow({ where: { id: productId }, include: { variants: true } });
        await tx.product.update({ where: { id: productId }, data: { ...data, stock: p.stock, categories: { set: p.categoryIds.map((id) => ({ id })) } } });
        if (before.stock !== p.stock && !p.variants.length) await tx.stockAdjustment.create({ data: { productId, change: p.stock - before.stock, resulting: p.stock, reason: "تعديل من صفحة المنتج", by: admin.name } });
        await tx.productImage.deleteMany({ where: { productId } });
        await tx.productImage.createMany({ data: images.map((im) => ({ ...im, productId: productId! })) });
        const keep = p.variants.filter((v) => v.id).map((v) => v.id!);
        await tx.productVariant.deleteMany({ where: { productId, id: { notIn: keep } } });
        for (const [i, v] of p.variants.entries()) {
          const vd = { name: v.name, colorHex: v.colorHex, priceDelta: v.priceDelta, stock: v.stock, sku: v.sku || null, active: v.active, sortOrder: i };
          if (v.id) {
            const old = before.variants.find((x) => x.id === v.id);
            await tx.productVariant.update({ where: { id: v.id }, data: vd });
            if (old && old.stock !== v.stock) await tx.stockAdjustment.create({ data: { productId, variantId: v.id, change: v.stock - old.stock, resulting: v.stock, reason: "تعديل من صفحة المنتج", by: admin.name } });
          } else {
            const nv = await tx.productVariant.create({ data: { ...vd, productId } });
            if (v.stock) await tx.stockAdjustment.create({ data: { productId, variantId: nv.id, change: v.stock, resulting: v.stock, reason: "لون جديد", by: admin.name } });
          }
        }
      } else {
        const created = await tx.product.create({
          data: { ...data, stock: p.stock, categories: { connect: p.categoryIds.map((id) => ({ id })) }, images: { create: images }, variants: { create: p.variants.map((v, i) => ({ name: v.name, colorHex: v.colorHex, priceDelta: v.priceDelta, stock: v.stock, sku: v.sku || null, active: v.active, sortOrder: i })) } },
        });
        productId = created.id;
        const opening = p.variants.length ? p.variants.reduce((a, v) => a + v.stock, 0) : p.stock;
        if (opening) await tx.stockAdjustment.create({ data: { productId, change: opening, resulting: opening, reason: "رصيد افتتاحي", by: admin.name } });
      }
      return productId!;
    });
    refreshStore();
    return ok(p.id ? "تم حفظ التعديلات" : "تمت إضافة المنتج", p.id ? undefined : `/admin/products/${id}`);
  } catch (e) {
    return fail(e);
  }
}

export async function duplicateProduct(id: string): Promise<ActionResult> {
  try {
    await requireAction("products");
    const p = await db.product.findUniqueOrThrow({ where: { id }, include: { images: true, variants: true, categories: { select: { id: true } } } });
    const { id: _id, createdAt: _c, updatedAt: _u, soldCount: _s, images, variants, categories, ...rest } = p;
    void _id; void _c; void _u; void _s;
    const copy = await db.product.create({
      data: {
        ...rest, name: `${p.name} (نسخة)`, slug: `${p.slug}-copy-${Date.now().toString(36)}`, sku: null, active: false,
        categories: { connect: categories }, images: { create: images.map(({ url, alt, sortOrder }) => ({ url, alt, sortOrder })) },
        variants: { create: variants.map(({ name, colorHex, priceDelta, stock, active, sortOrder }) => ({ name, colorHex, priceDelta, stock, active, sortOrder })) },
      },
    });
    return ok("تم إنشاء نسخة (مخفية حتى تفعّليها)", `/admin/products/${copy.id}`);
  } catch (e) {
    return fail(e);
  }
}

export async function toggleProduct(id: string, field: "active" | "featured"): Promise<ActionResult> {
  try {
    await requireAction("products");
    const p = await db.product.findUniqueOrThrow({ where: { id } });
    await db.product.update({ where: { id }, data: { [field]: !p[field] } });
    refreshStore();
    return ok(field === "active" ? (p.active ? "تم إخفاء المنتج" : "المنتج ظاهر الآن") : p.featured ? "أزيل من المميزة" : "أضيف للمميزة");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    await requireAction("products");
    await db.product.delete({ where: { id } }); // order items keep their own copy of name/price
    refreshStore();
    return ok("تم حذف المنتج", "/admin/products");
  } catch (e) {
    return fail(e);
  }
}
