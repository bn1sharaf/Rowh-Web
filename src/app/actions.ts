"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { getLocale } from "@/lib/i18n/server";
import { priceCart, type PricedCart } from "@/lib/pricing";
import { checkoutSchema, normaliseSaudiPhone, type CartLineInput } from "@/lib/validation";

export async function priceCartAction(lines: CartLineInput[], couponCode?: string | null): Promise<PricedCart> {
  const locale = await getLocale();
  return priceCart(Array.isArray(lines) ? lines.slice(0, 50) : [], locale, typeof couponCode === "string" ? couponCode.slice(0, 40) : null);
}

export type CreateOrderResult =
  | { ok: true; orderId: string; number: string }
  | { ok: false; fieldErrors?: Record<string, string>; error?: "generic" | "empty" | "unavailable" | "stock" | "coupon"; productName?: string };

function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RW-${ymd}-${rand}`;
}

class CouponError extends Error {
  constructor() {
    super("coupon");
  }
}

class StockError extends Error {
  constructor(public productName: string) {
    super("stock");
  }
}

export async function createOrderAction(input: { lines: CartLineInput[]; customer: unknown; couponCode?: string | null }): Promise<CreateOrderResult> {
  const locale = await getLocale();
  const parsed = checkoutSchema.safeParse(input.customer);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = issue.message;
    return { ok: false, fieldErrors };
  }
  const customer = parsed.data;
  const phone = normaliseSaudiPhone(customer.phone)!;

  const couponCode = typeof input.couponCode === "string" && input.couponCode.trim() ? input.couponCode.trim().slice(0, 40) : null;
  const cart = await priceCart(Array.isArray(input.lines) ? input.lines.slice(0, 50) : [], locale, couponCode);
  if (!cart.lines.length) return { ok: false, error: "empty" };
  const bad = cart.lines.find((l) => l.problem);
  if (bad) return { ok: false, error: bad.problem!, productName: bad.name };
  if (couponCode && cart.couponError) return { ok: false, error: "coupon" };

  try {
    const order = await prisma.$transaction(async (tx) => {
      // Reserve stock atomically; fails if someone bought the last piece meanwhile.
      for (const l of cart.lines) {
        const res = l.variantId
          ? await tx.productVariant.updateMany({ where: { id: l.variantId, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity } } })
          : await tx.product.updateMany({ where: { id: l.productId, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity } } });
        if (res.count !== 1) throw new StockError(l.name);
        await tx.product.update({ where: { id: l.productId }, data: { soldCount: { increment: l.quantity } } });
      }
      if (cart.coupon) {
        // Count the use atomically, respecting the usage limit.
        const c = await tx.coupon.findUnique({ where: { code: cart.coupon.code } });
        const used = await tx.coupon.updateMany({
          where: { code: cart.coupon.code, ...(c?.usageLimit != null ? { usedCount: { lt: c.usageLimit } } : {}) },
          data: { usedCount: { increment: 1 } },
        });
        if (used.count !== 1) throw new CouponError();
      }
      const customerRow = await tx.customer.upsert({
        where: { phone },
        update: { name: customer.customerName, city: customer.city, district: customer.district, address: customer.address },
        create: { phone, name: customer.customerName, city: customer.city, district: customer.district, address: customer.address },
      });
      for (let attempt = 0; ; attempt++) {
        const number = orderNumber();
        const exists = await tx.order.findUnique({ where: { number }, select: { id: true } });
        if (exists && attempt < 5) continue;
        const created = await tx.order.create({
          data: {
            number,
            status: "NEW",
            paymentMethod: "COD",
            customerId: customerRow.id,
            discount: cart.discount,
            couponCode: cart.coupon?.code ?? null,
            history: { create: { status: "NEW", note: "طلب جديد من المتجر", by: "system" } },
            customerName: customer.customerName,
            phone,
            city: customer.city,
            district: customer.district,
            address: customer.address,
            notes: customer.notes ?? "",
            subtotal: cart.subtotal,
            shippingFee: cart.shippingFee,
            total: cart.total,
            locale,
            items: {
              create: cart.lines.map((l) => ({
                productId: l.productId,
                variantId: l.variantId,
                nameAr: l.nameAr,
                nameEn: l.nameEn,
                variantNameAr: l.variantNameAr,
                variantNameEn: l.variantNameEn,
                sku: l.sku,
                image: l.image,
                unitPrice: l.unitPrice,
                quantity: l.quantity,
                embroideryName: l.embroideryName,
                embroideryPrice: l.embroideryPrice,
                lineTotal: l.lineTotal,
              })),
            },
          },
        });
        // Inventory history: one line per reserved item.
        for (const l of cart.lines) {
          const resulting = l.variantId
            ? ((await tx.productVariant.findUnique({ where: { id: l.variantId }, select: { stock: true } }))?.stock ?? 0)
            : ((await tx.product.findUnique({ where: { id: l.productId }, select: { stock: true } }))?.stock ?? 0);
          await tx.stockAdjustment.create({
            data: { productId: l.productId, variantId: l.variantId, change: -l.quantity, resulting, reason: `طلب ${number}`, by: "system" },
          });
        }
        return created;
      }
    });
    return { ok: true, orderId: order.id, number: order.number };
  } catch (e) {
    if (e instanceof StockError) return { ok: false, error: "stock", productName: e.productName };
    if (e instanceof CouponError) return { ok: false, error: "coupon" };
    console.error("createOrder failed", e);
    return { ok: false, error: "generic" };
  }
}

export async function subscribeAction(email: string): Promise<{ ok: boolean }> {
  const parsed = z.string().trim().toLowerCase().email().max(200).safeParse(email);
  if (!parsed.success) return { ok: false };
  await prisma.subscriber.upsert({ where: { email: parsed.data }, update: {}, create: { email: parsed.data } });
  return { ok: true };
}

export async function setLocaleAction(locale: "ar" | "en") {
  const { cookies } = await import("next/headers");
  (await cookies()).set("lang", locale === "en" ? "en" : "ar", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
