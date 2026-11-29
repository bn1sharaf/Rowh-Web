import { NextResponse } from "next/server";
import { z } from "zod";
import { quote } from "@/lib/orders";

const schema = z.object({ items: z.array(z.object({ productId: z.string().max(40), variantId: z.string().max(40).nullish(), qty: z.number().int().min(1).max(20), embroideryName: z.string().max(60).nullish() })).max(30), coupon: z.string().max(40).optional() });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  const q = await quote(parsed.data.items, parsed.data.coupon);
  return NextResponse.json({ ...q, coupon: q.coupon ? { code: q.coupon.code, type: q.coupon.type, value: q.coupon.value } : null });
}
