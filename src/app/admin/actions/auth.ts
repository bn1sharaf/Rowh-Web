"use server";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, getAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import type { ActionResult } from "@/components/admin/forms";

export async function login(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000) || !rateLimit(`login:${email}`, 5, 15 * 60_000)) return { ok: false, error: "محاولات كثيرة، انتظري ١٥ دقيقة" };
  const user = await db.adminUser.findUnique({ where: { email } });
  // constant-ish time: always run bcrypt
  const valid = await bcrypt.compare(password, user?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
  if (!user || !valid || !user.active) return { ok: false, error: "البريد أو كلمة المرور غير صحيحة" };
  await db.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user);
  return { ok: true, redirect: "/admin" };
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changeOwnPassword(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const me = await getAdmin();
  if (!me) return { ok: false, error: "انتهت الجلسة" };
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 10) return { ok: false, error: "كلمة المرور الجديدة يجب أن تكون ١٠ أحرف على الأقل" };
  const u = await db.adminUser.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await bcrypt.compare(current, u.passwordHash))) return { ok: false, error: "كلمة المرور الحالية غير صحيحة" };
  const updated = await db.adminUser.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  await createSession(updated);
  return { ok: true, message: "تم تغيير كلمة المرور" };
}
