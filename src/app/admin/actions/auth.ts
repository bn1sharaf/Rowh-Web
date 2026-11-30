"use server";

import bcrypt from "bcryptjs";
import { timingSafeEqual } from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/components/admin/forms";
import { createSession, destroySession, getAdmin, requireAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ROLES } from "@/lib/permissions";
import { rateLimit } from "@/lib/ratelimit";
import { fail, ok, str } from "./util";

let dummyHash: string | null = null;
const getDummyHash = async () => (dummyHash ??= await bcrypt.hash("not-a-real-password", 12));

function sameText(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** True when the typed email and password are the ADMIN_EMAIL / ADMIN_PASSWORD set on the host. */
function matchesEnvOwner(email: string, password: string) {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envEmail || !envPassword || envPassword.trim().length < 10 || email !== envEmail) return false;
  return sameText(password, envPassword) || sameText(password.trim(), envPassword.trim());
}

export async function login(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000) || !rateLimit(`login:${email}`, 5, 15 * 60_000)) {
    return { ok: false, error: "محاولات كثيرة. انتظري ١٥ دقيقة ثم حاولي مجدداً.", at: Date.now() };
  }
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.trim().length < 32) {
    console.error("login: AUTH_SECRET is missing or shorter than 32 characters");
    return { ok: false, error: "الدخول غير مُعدّ على الخادم بعد: أضيفي AUTH_SECRET (٣٢ حرفاً على الأقل) في Vercel ثم أعيدي النشر.", at: Date.now() };
  }
  let user = await prisma.adminUser.findUnique({ where: { email } });
  // Always run bcrypt so response time doesn't reveal whether the email exists.
  let valid = await bcrypt.compare(password, user?.passwordHash ?? (await getDummyHash()));
  if (!valid && matchesEnvOwner(email, password)) {
    // The owner from ADMIN_EMAIL / ADMIN_PASSWORD can always get in, even if the deploy step
    // that creates the account didn't run or ran against another database.
    const passwordHash = await bcrypt.hash(password, 12);
    user = await prisma.adminUser.upsert({
      where: { email },
      update: { passwordHash, active: true, role: "OWNER" },
      create: { email, name: process.env.ADMIN_NAME || "Owner", passwordHash, role: "OWNER" },
    });
    valid = true;
  }
  if (!user || !valid || !user.active) {
    // Before any account exists there is nothing to protect, so say what is missing.
    if ((await prisma.adminUser.count()) === 0) {
      const hasEnv = Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim());
      return {
        ok: false,
        error: hasEnv
          ? "لا يوجد حساب بعد. اكتبي البريد وكلمة المرور كما في ADMIN_EMAIL و ADMIN_PASSWORD في Vercel تماماً."
          : "لا يوجد حساب بعد، وهذا النشر لا يرى ADMIN_EMAIL و ADMIN_PASSWORD. فعّليهما لبيئة Preview في Vercel ثم أعيدي النشر.",
        at: Date.now(),
      };
    }
    const envMissing = !process.env.ADMIN_EMAIL?.trim() || !process.env.ADMIN_PASSWORD?.trim();
    return {
      ok: false,
      error: envMissing
        ? "البريد أو كلمة المرور غير صحيحة. (هذا النشر لا يرى ADMIN_EMAIL و ADMIN_PASSWORD من Vercel.)"
        : "البريد أو كلمة المرور غير صحيحة.",
      at: Date.now(),
    };
  }
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user);
  return ok(undefined, "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changeOwnPassword(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const me = await getAdmin();
    if (!me) throw new Error("UNAUTHORIZED");
    const current = String(fd.get("current") ?? "");
    const next = String(fd.get("next") ?? "");
    if (next.length < 10) throw new Error("كلمة المرور الجديدة يجب أن تكون ١٠ أحرف على الأقل.");
    const u = await prisma.adminUser.findUniqueOrThrow({ where: { id: me.id } });
    if (!(await bcrypt.compare(current, u.passwordHash))) throw new Error("كلمة المرور الحالية غير صحيحة.");
    const updated = await prisma.adminUser.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
    await createSession(updated);
    return ok("تم تغيير كلمة المرور.");
  } catch (e) {
    return fail(e);
  }
}

export async function saveUser(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const me = await requireAction("users.manage");
    const id = str(fd, "id");
    const email = str(fd, "email").toLowerCase();
    const name = str(fd, "name");
    const role = str(fd, "role");
    const password = String(fd.get("password") ?? "");
    const active = fd.get("active") === "on";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("اكتبي بريداً إلكترونياً صحيحاً.");
    if (name.length < 2) throw new Error("اكتبي الاسم.");
    if (!(ROLES as readonly string[]).includes(role)) throw new Error("اختاري الصلاحية.");
    if (id === me.id && (role !== "OWNER" || !active)) throw new Error("لا يمكنكِ تقليل صلاحيتك أو إيقاف حسابك.");
    if (password && password.length < 10) throw new Error("كلمة المرور يجب أن تكون ١٠ أحرف على الأقل.");
    if (id) {
      await prisma.adminUser.update({
        where: { id },
        data: { email, name, role, active, ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}) },
      });
      return ok("تم حفظ المستخدم.");
    }
    if (!password) throw new Error("اكتبي كلمة مرور للمستخدم الجديد.");
    await prisma.adminUser.create({ data: { email, name, role, active, passwordHash: await bcrypt.hash(password, 12) } });
    return ok("تمت إضافة المستخدم.");
  } catch (e) {
    return fail(e);
  }
}
