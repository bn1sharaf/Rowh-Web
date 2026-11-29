"use server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { requireAction } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { ActionResult } from "@/components/admin/forms";
import { fail, ok, refreshStore, str } from "./util";

export async function saveSettings(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("settings");
    const updates: [string, string][] = [];
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (!fd.has(key)) continue;
      let v = String(fd.get(key) ?? "").trim().slice(0, 8000);
      if (key === "whatsapp" || key === "phone") {
        v = v.replace(/\D/g, "");
        if (v.startsWith("05")) v = "966" + v.slice(1);
        if (v && !/^9665\d{8}$/.test(v)) return { ok: false, error: "رقم واتساب غير صحيح، اكتبيه بصيغة 05XXXXXXXX" };
      }
      if (["shippingFee", "freeShippingThreshold"].includes(key) && !(Number(v) >= 0)) return { ok: false, error: "قيم الشحن يجب أن تكون أرقاماً" };
      if (["instagram", "tiktok", "snapchat", "x"].includes(key) && v && !v.startsWith("https://")) return { ok: false, error: "روابط التواصل يجب أن تبدأ بـ https://" };
      updates.push([key, v]);
    }
    if (fd.has("announcementActiveFlag")) updates.push(["announcementActive", fd.get("announcementActive") === "on" ? "true" : "false"]);
    await db.$transaction(updates.map(([key, value]) => db.setting.upsert({ where: { key }, update: { value }, create: { key, value } })));
    refreshStore();
    return ok("تم حفظ الإعدادات");
  } catch (e) {
    return fail(e);
  }
}

export async function saveUser(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const me = await requireAction("users");
    const id = str(fd, "id");
    const email = str(fd, "email").toLowerCase();
    const name = str(fd, "name");
    const role = str(fd, "role");
    const password = String(fd.get("password") ?? "");
    const active = fd.get("active") === "on";
    if (!["OWNER", "MANAGER", "STAFF"].includes(role)) return { ok: false, error: "صلاحية غير صحيحة" };
    if (!/^\S+@\S+\.\S+$/.test(email) || !name) return { ok: false, error: "الاسم والبريد مطلوبان" };
    if (password && password.length < 10) return { ok: false, error: "كلمة المرور ١٠ أحرف على الأقل" };
    if (id === me.id && (role !== "OWNER" || !active)) return { ok: false, error: "لا يمكنك إزالة صلاحية المالكة عن حسابك" };
    if (id) {
      await db.adminUser.update({ where: { id }, data: { email, name, role, active, ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}) } });
    } else {
      if (!password) return { ok: false, error: "اكتبي كلمة مرور للمستخدم الجديد" };
      await db.adminUser.create({ data: { email, name, role, active, passwordHash: await bcrypt.hash(password, 12) } });
    }
    return ok(id ? "تم حفظ المستخدم" : "تمت إضافة المستخدم");
  } catch (e) {
    return fail(e);
  }
}
