"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { getLocale } from "@/lib/i18n/server";
import { priceCart, type PricedCart } from "@/lib/pricing";
import { checkoutSchema, normaliseSaudiPhone, type CartLineInput } from "@/lib/validation";

export async function priceCartAction(lines: CartLineInput[]): Promise<PricedCart> {
  const locale = await getLocale();
  return priceCart(Array.isArray(lines) ? lines.slice(0, 50) : [], locale);
}

export type CreateOrderResult =
  | { ok: true; orderId: string; number: string }
  | { ok: false; fieldErrors?: Record<string, string>; error?: "generic" | "empty" | "unavailable" | "stock"; productName?: string };

function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RW-${ymd}-${rand}`;
}

class StockError extends Error {
  constructor(public productName: string) {
    super("stock");
  }
}

export async function createOrderAction(input: { lines: CartLineInput[]; customer: unknown }): Promise<CreateOrderResult> {
  const locale = await getLocale();
  const parsed = checkoutSchema.safeParse(input.customer);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = issue.message;
    return { ok: false, fieldErrors };
  }
  const customer = parsed.data;
  const phone = normaliseSaudiPhone(customer.phone)!;

  const cart = await priceCart(Array.isArray(input.lines) ? input.lines.slice(0, 50) : [], locale);
  if (!cart.lines.length) return { ok: false, error: "empty" };
  const bad = cart.lines.find((l) => l.problem);
  if (bad) return { ok: false, error: bad.problem!, productName: bad.name };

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
      for (let attempt = 0; ; attempt++) {
        const number = orderNumber();
        const exists = await tx.order.findUnique({ where: { number }, select: { id: true } });
        if (exists && attempt < 5) continue;
        return tx.order.create({
          data: {
            number,
            status: "NEW",
            paymentMethod: "COD",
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
      }
    });
    return { ok: true, orderId: order.id, number: order.number };
  } catch (e) {
    if (e instanceof StockError) return { ok: false, error: "stock", productName: e.productName };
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
