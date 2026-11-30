"use server";

import { z } from "zod";
import type { ActionResult } from "@/components/admin/forms";
import { requireAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bool, fail, int, ok, refreshStore, sar, slugify, str } from "./util";
import { IMAGE_URL_RE } from "@/lib/uploads";

const imagesSchema = z.array(z.object({ url: z.string().regex(IMAGE_URL_RE), altAr: z.string().max(200), altEn: z.string().max(200) })).max(20);
const specsSchema = z.array(z.object({ labelAr: z.string().max(60), labelEn: z.string().max(60), valueAr: z.string().max(200), valueEn: z.string().max(200) })).max(30);
const variantsSchema = z
  .array(
    z.object({
      id: z.string().optional(),
      nameAr: z.string().trim().min(1, "اكتبي اسم كل خيار.").max(60),
      nameEn: z.string().trim().max(60),
      colorHex: z.string().regex(/^(#[0-9a-fA-F]{6})?$/),
      sku: z.string().trim().min(1, "اكتبي SKU لكل خيار.").max(60),
      priceDelta: z.string(),
      stock: z.string(),
      active: z.boolean(),
    }),
  )
  .max(30);

function parse<T>(schema: z.ZodType<T>, raw: string, label: string): T {
  let json: unknown;
  try {
    json = JSON.parse(raw || "[]");
  } catch {
    throw new Error(`بيانات ${label} غير صحيحة.`);
  }
  const r = schema.safeParse(json);
  if (!r.success) throw new Error(r.error.issues[0]?.message?.length && /[؀-ۿ]/.test(r.error.issues[0].message) ? r.error.issues[0].message : `بيانات ${label} غير صحيحة.`);
  return r.data;
}

export async function saveProduct(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("products.manage");
    const id = str(fd, "id") || null;
    const nameAr = str(fd, "nameAr");
    const nameEn = str(fd, "nameEn");
    if (nameAr.length < 2) throw new Error("اكتبي اسم المنتج بالعربية.");
    const sku = str(fd, "sku").toUpperCase();
    if (!sku) throw new Error("اكتبي رمز المنتج SKU.");
    let slug = slugify(str(fd, "slug") || nameEn || nameAr);
    if (!slug) throw new Error("اكتبي رابط المنتج.");
    const clash = await prisma.product.findFirst({ where: { slug, NOT: id ? { id } : undefined }, select: { id: true } });
    if (clash) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

    const price = sar(fd, "price", null);
    if (price === null || price <= 0) throw new Error("اكتبي سعر المنتج.");
    const salePrice = sar(fd, "salePrice", null);
    if (salePrice !== null && salePrice >= price) throw new Error("سعر التخفيض يجب أن يكون أقل من السعر الأصلي.");

    const images = parse(imagesSchema, str(fd, "images"), "الصور");
    const specs = parse(specsSchema, str(fd, "specs"), "المواصفات");
    const variants = parse(variantsSchema, str(fd, "variants"), "الخيارات").map((v) => ({
      ...v,
      sku: v.sku.toUpperCase(),
      priceDelta: Math.round(Number(v.priceDelta || 0) * 100),
      stock: Math.max(0, Math.round(Number(v.stock || 0))),
    }));
    if (variants.some((v) => !Number.isFinite(v.priceDelta) || !Number.isFinite(v.stock))) throw new Error("قيم الخيارات غير صحيحة.");
    if (new Set(variants.map((v) => v.sku)).size !== variants.length) throw new Error("كل خيار يحتاج SKU مختلفاً.");
    const categoryIds = fd.getAll("categoryIds").map(String).filter(Boolean);

    const data = {
      nameAr,
      nameEn,
      slug,
      sku,
      shortAr: str(fd, "shortAr"),
      shortEn: str(fd, "shortEn"),
      descriptionAr: str(fd, "descriptionAr"),
      descriptionEn: str(fd, "descriptionEn"),
      specs: JSON.stringify(specs),
      price,
      salePrice,
      active: bool(fd, "active"),
      featured: bool(fd, "featured"),
      isNew: bool(fd, "isNew"),
      embroideryEnabled: bool(fd, "embroideryEnabled"),
      embroideryMaxLength: Math.min(40, Math.max(1, int(fd, "embroideryMaxLength", 18)!)),
      embroideryPrice: sar(fd, "embroideryPrice", 0)!,
      embroideryNoteAr: str(fd, "embroideryNoteAr"),
      embroideryNoteEn: str(fd, "embroideryNoteEn"),
      embroideryPrepDays: Math.max(0, int(fd, "embroideryPrepDays", 4)!),
      prepDays: Math.max(0, int(fd, "prepDays", 2)!),
      seoTitleAr: str(fd, "seoTitleAr") || null,
      seoTitleEn: str(fd, "seoTitleEn") || null,
      seoDescAr: str(fd, "seoDescAr") || null,
      seoDescEn: str(fd, "seoDescEn") || null,
      keywords: str(fd, "keywords"),
    };
    const formStock = Math.max(0, int(fd, "stock", 0)!);

    const productId = await prisma.$transaction(async (tx) => {
      const existing = id ? await tx.product.findUniqueOrThrow({ where: { id }, include: { variants: true } }) : null;
      const stock = variants.length ? 0 : formStock;
      const product = existing ? await tx.product.update({ where: { id: existing.id }, data: { ...data, stock } }) : await tx.product.create({ data: { ...data, stock } });
      const log = (change: number, resulting: number, variantId: string | null) =>
        change !== 0 && tx.stockAdjustment.create({ data: { productId: product.id, variantId, change, resulting, reason: "تعديل من صفحة المنتج", by: admin.name } });

      if (!variants.length) await log(stock - (existing && !existing.variants.length ? existing.stock : 0), stock, null);

      // Images and categories are replaced wholesale.
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      if (images.length) await tx.productImage.createMany({ data: images.map((im, i) => ({ ...im, productId: product.id, sortOrder: i })) });
      await tx.productCategory.deleteMany({ where: { productId: product.id } });
      if (categoryIds.length) await tx.productCategory.createMany({ data: categoryIds.map((categoryId) => ({ productId: product.id, categoryId })) });

      // Variants: update kept ones, create new ones, remove the rest.
      const keep = new Set(variants.filter((v) => v.id).map((v) => v.id));
      for (const old of existing?.variants ?? []) if (!keep.has(old.id)) await tx.productVariant.delete({ where: { id: old.id } });
      for (const [i, v] of variants.entries()) {
        const vData = { nameAr: v.nameAr, nameEn: v.nameEn, colorHex: v.colorHex || null, sku: v.sku, priceDelta: v.priceDelta, stock: v.stock, active: v.active, sortOrder: i };
        const prev = v.id ? existing?.variants.find((x) => x.id === v.id) : undefined;
        if (prev) {
          await tx.productVariant.update({ where: { id: prev.id }, data: vData });
          await log(v.stock - prev.stock, v.stock, prev.id);
        } else {
          const created = await tx.productVariant.create({ data: { ...vData, productId: product.id } });
          await log(v.stock, v.stock, created.id);
        }
      }
      return product.id;
    });
    refreshStore();
    return ok(id ? "تم حفظ المنتج." : "تمت إضافة المنتج.", `/admin/products/${productId}?${id ? "saved" : "created"}=${Date.now()}`);
  } catch (e) {
    return fail(e);
  }
}

export async function duplicateProduct(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("products.manage");
    const src = await prisma.product.findUniqueOrThrow({ where: { id: str(fd, "id") }, include: { images: true, variants: true, categories: true } });
    const suffix = Math.random().toString(36).slice(2, 6);
    const { id: _id, createdAt: _c, updatedAt: _u, images, variants, categories, ...rest } = src;
    void _id; void _c; void _u;
    const copy = await prisma.product.create({
      data: {
        ...rest,
        nameAr: `${src.nameAr} (نسخة)`,
        nameEn: src.nameEn ? `${src.nameEn} (copy)` : "",
        slug: `${src.slug}-${suffix}`,
        sku: `${src.sku}-${suffix.toUpperCase()}`,
        active: false,
        soldCount: 0,
        stock: 0,
        images: { create: images.map(({ url, altAr, altEn, sortOrder }) => ({ url, altAr, altEn, sortOrder })) },
        variants: { create: variants.map((v) => ({ nameAr: v.nameAr, nameEn: v.nameEn, colorHex: v.colorHex, sku: `${v.sku}-${suffix.toUpperCase()}`, priceDelta: v.priceDelta, stock: 0, active: v.active, sortOrder: v.sortOrder })) },
        categories: { create: categories.map((c) => ({ categoryId: c.categoryId })) },
      },
    });
    return ok("تم نسخ المنتج. النسخة مخفية حتى تراجعيها.", `/admin/products/${copy.id}`);
  } catch (e) {
    return fail(e);
  }
}

export async function deleteProduct(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("products.manage");
    await prisma.product.delete({ where: { id: str(fd, "id") } });
    refreshStore();
    return ok("تم حذف المنتج. الطلبات السابقة تحتفظ بتفاصيله.", "/admin/products");
  } catch (e) {
    return fail(e);
  }
}

export async function toggleProduct(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("products.manage");
    const p = await prisma.product.findUniqueOrThrow({ where: { id: str(fd, "id") } });
    await prisma.product.update({ where: { id: p.id }, data: { active: !p.active } });
    refreshStore();
    return ok(p.active ? "أُخفي المنتج من المتجر." : "أصبح المنتج ظاهراً في المتجر.");
  } catch (e) {
    return fail(e);
  }
}
