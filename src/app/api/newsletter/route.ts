import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(`nl:${clientIp(req)}`, 5, 60_000)) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });
  const p = z.object({ email: z.string().trim().toLowerCase().email().max(120) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "البريد الإلكتروني غير صحيح" }, { status: 400 });
  await db.subscriber.upsert({ where: { email: p.data.email }, update: {}, create: { email: p.data.email } });
  return NextResponse.json({ ok: true });
}
