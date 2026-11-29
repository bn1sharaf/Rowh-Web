import { NextResponse } from "next/server";
import { orderSchema } from "@/lib/validation";
import { createOrder, OrderError, whatsappLink, whatsappMessage } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(`order:${clientIp(req)}`, 8, 10 * 60_000)) return NextResponse.json({ error: "محاولات كثيرة، انتظري قليلاً ثم حاولي مجدداً" }, { status: 429 });
  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: issue?.message || "بيانات غير مكتملة", field: issue?.path.at(-1) }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ error: "تعذر إرسال الطلب" }, { status: 400 });
  try {
    const order = await createOrder(parsed.data);
    const s = await getSettings();
    return NextResponse.json({
      number: order.number,
      token: order.accessToken,
      total: order.total,
      whatsappUrl: s.whatsapp ? whatsappLink(s.whatsapp, whatsappMessage(order, s.storeName)) : null,
    });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message, field: e.field }, { status: 409 });
    console.error("order failed", e);
    return NextResponse.json({ error: "حدث خطأ غير متوقع، حاولي مرة أخرى أو تواصلي معنا عبر واتساب" }, { status: 500 });
  }
}
