import "server-only";
import { randomBytes } from "crypto";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { getSettings, num } from "./settings";
import { effectivePrice, normalizePhone, round2, sar, displayPhone } from "./format";
import { cleanEmbroidery, embroideryError, type OrderInput } from "./validation";
import { statusLabel } from "./constants";

type InItem = { productId: string; variantId?: string | null; qty: number; embroideryName?: string | null };

export type QuoteLine = {
  productId: string; variantId: string | null; slug: string; name: string; image: string | null; variantName: string | null;
  embroideryName: string | null; embroideryFee: number; unitPrice: number; qty: number; lineTotal: number; available: number; prepDays: number; error?: string;
};

export class OrderError extends Error {
  constructor(message: string, public field?: string) { super(message); }
}

export async function validateCoupon(code: string | undefined, subtotal: number, tx: Prisma.TransactionClient = db) {
  if (!code) return { coupon: null, discount: 0, error: null as string | null };
  const c = await tx.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!c || !c.active) return { coupon: null, discount: 0, error: "كود الخصم غير صحيح" };
  if (c.expiresAt && c.expiresAt < new Date()) return { coupon: null, discount: 0, error: "انتهت صلاحية كود الخصم" };
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return { coupon: null, discount: 0, error: "تم استخدام هذا الكود بالكامل" };
  if (subtotal < c.minOrder) return { coupon: null, discount: 0, error: `الكود يتطلب طلباً بقيمة ${sar(c.minOrder)} أو أكثر` };
  const discount = round2(Math.min(subtotal, c.type === "PERCENT" ? (subtotal * c.value) / 100 : c.value));
  return { coupon: c, discount, error: null };
}

/** Server-side pricing. Never trusts prices from the client. */
export async function quote(items: InItem[], couponCode?: string, tx: Prisma.TransactionClient = db) {
  const s = await getSettings();
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await tx.product.findMany({ where: { id: { in: ids } }, include: { variants: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } } });
  const lines: QuoteLine[] = [];
  for (const it of items) {
    const p = products.find((x) => x.id === it.productId);
    if (!p || !p.active) {
      lines.push({ productId: it.productId, variantId: it.variantId ?? null, slug: "", name: "منتج غير متاح", image: null, variantName: null, embroideryName: null, embroideryFee: 0, unitPrice: 0, qty: it.qty, lineTotal: 0, available: 0, prepDays: 0, error: "هذا المنتج لم يعد متاحاً" });
      continue;
    }
    let error: string | undefined;
    let v = null as (typeof p.variants)[number] | null;
    if (p.variants.some((x) => x.active)) {
      v = p.variants.find((x) => x.id === it.variantId && x.active) ?? null;
      if (!v) error = "اختاري لوناً متاحاً";
    }
    const available = v ? v.stock : p.stock;
    if (!error && available < it.qty) error = available > 0 ? `المتوفر ${available} فقط` : "نفدت الكمية";
    let emb: string | null = null;
    let embFee = 0;
    if (it.embroideryName && it.embroideryName.trim()) {
      if (!p.embroideryEnabled) error = error ?? "هذا المنتج لا يدعم التطريز";
      else {
        const e = embroideryError(it.embroideryName, p.embroideryMaxLength);
        if (e) error = error ?? `اسم التطريز: ${e}`;
        emb = cleanEmbroidery(it.embroideryName);
        embFee = p.embroideryPrice;
      }
    }
    const unit = round2(effectivePrice(p) + (v?.priceDelta ?? 0));
    lines.push({
      productId: p.id, variantId: v?.id ?? null, slug: p.slug, name: p.name, image: p.images[0]?.url ?? null, variantName: v?.name ?? null,
      embroideryName: emb, embroideryFee: embFee, unitPrice: unit, qty: it.qty, lineTotal: round2((unit + embFee) * it.qty), available, prepDays: p.prepDays, error,
    });
  }
  const subtotal = round2(lines.reduce((a, l) => a + l.unitPrice * l.qty, 0));
  const embroideryFee = round2(lines.reduce((a, l) => a + l.embroideryFee * l.qty, 0));
  const goods = round2(subtotal + embroideryFee);
  const { coupon, discount, error: couponError } = await validateCoupon(couponCode, goods, tx);
  const threshold = num(s.freeShippingThreshold);
  const shipping = threshold > 0 && goods - discount >= threshold ? 0 : num(s.shippingFee);
  const total = round2(goods - discount + shipping);
  return { lines, subtotal, embroideryFee, discount, shipping, total, coupon, couponError, freeShippingThreshold: threshold, ok: lines.every((l) => !l.error) };
}

async function nextOrderNumber(tx: Prisma.TransactionClient) {
  const c = await tx.counter.upsert({ where: { key: "order" }, update: { value: { increment: 1 } }, create: { key: "order", value: 1001 } });
  return `RW-${c.value}`;
}

export async function createOrder(input: OrderInput) {
  const phone = normalizePhone(input.customer.phone);
  if (!phone) throw new OrderError("رقم الجوال غير صحيح، اكتبيه بصيغة 05XXXXXXXX", "phone");

  return db.$transaction(async (tx) => {
    const q = await quote(input.items, input.coupon || undefined, tx);
    const bad = q.lines.find((l) => l.error);
    if (bad) throw new OrderError(`${bad.name}: ${bad.error}`);
    if (input.coupon && q.couponError) throw new OrderError(q.couponError, "coupon");

    // decrement stock atomically; fails if someone bought the last piece first
    for (const l of q.lines) {
      if (l.variantId) {
        const r = await tx.productVariant.updateMany({ where: { id: l.variantId, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
        if (r.count === 0) throw new OrderError(`${l.name}: الكمية لم تعد متوفرة`);
        const v = await tx.productVariant.findUniqueOrThrow({ where: { id: l.variantId } });
        await tx.stockAdjustment.create({ data: { productId: l.productId, variantId: l.variantId, change: -l.qty, resulting: v.stock, reason: "طلب جديد", by: "store" } });
      } else {
        const r = await tx.product.updateMany({ where: { id: l.productId, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
        if (r.count === 0) throw new OrderError(`${l.name}: الكمية لم تعد متوفرة`);
        const p = await tx.product.findUniqueOrThrow({ where: { id: l.productId } });
        await tx.stockAdjustment.create({ data: { productId: l.productId, change: -l.qty, resulting: p.stock, reason: "طلب جديد", by: "store" } });
      }
      await tx.product.update({ where: { id: l.productId }, data: { soldCount: { increment: l.qty } } });
    }
    if (q.coupon) await tx.coupon.update({ where: { id: q.coupon.id }, data: { usedCount: { increment: 1 } } });

    const c = input.customer;
    const customer = await tx.customer.upsert({
      where: { phone },
      update: { name: c.name, city: c.city, district: c.district, address: c.address },
      create: { phone, name: c.name, city: c.city, district: c.district, address: c.address },
    });
    const number = await nextOrderNumber(tx);
    const order = await tx.order.create({
      data: {
        number, accessToken: randomBytes(16).toString("hex"), customerId: customer.id, customerName: c.name, phone, city: c.city, district: c.district, address: c.address, notes: c.notes ?? "",
        subtotal: q.subtotal, embroideryFee: q.embroideryFee, shippingFee: q.shipping, discount: q.discount, total: q.total, couponCode: q.coupon?.code ?? null,
        items: { create: q.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, productName: l.name, productSlug: l.slug, image: l.image, variantName: l.variantName, embroideryName: l.embroideryName, embroideryFee: l.embroideryFee, unitPrice: l.unitPrice, quantity: l.qty, lineTotal: l.lineTotal })) },
        history: { create: { status: "NEW", note: "تم استلام الطلب من المتجر", by: "store" } },
      },
      include: { items: true },
    });
    return order;
  });
}

type OrderForMsg = Prisma.OrderGetPayload<{ include: { items: true } }>;
export function whatsappMessage(o: OrderForMsg, storeName: string) {
  const lines = [
    `السلام عليكم ${storeName} 🤍`,
    `أرغب بتأكيد طلبي رقم: *${o.number}*`,
    "",
    "*المنتجات:*",
    ...o.items.map((i) => `• ${i.productName}${i.variantName ? ` (${i.variantName})` : ""} × ${i.quantity}${i.embroideryName ? `\n   ✦ التطريز: «${i.embroideryName}»` : ""} = ${sar(i.lineTotal)}`),
    "",
    `المجموع الفرعي: ${sar(o.subtotal + o.embroideryFee)}`,
    ...(o.discount > 0 ? [`الخصم${o.couponCode ? ` (${o.couponCode})` : ""}: -${sar(o.discount)}`] : []),
    `الشحن: ${o.shippingFee > 0 ? sar(o.shippingFee) : "مجاني"}`,
    `*الإجمالي: ${sar(o.total)}* (الدفع عند الاستلام)`,
    "",
    "*بيانات التوصيل:*",
    `الاسم: ${o.customerName}`,
    `الجوال: ${displayPhone(o.phone)}`,
    `المدينة: ${o.city} - حي ${o.district}`,
    `العنوان: ${o.address}`,
    ...(o.notes ? [`ملاحظات: ${o.notes}`] : []),
  ];
  return lines.join("\n");
}
export const whatsappLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
export { statusLabel };
