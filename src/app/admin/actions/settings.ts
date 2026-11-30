"use server";

import type { ActionResult } from "@/components/admin/forms";
import { requireAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fail, ok, refreshStore, sar, str } from "./util";

const TEXT_KEYS = [
  "storeNameAr", "storeNameEn", "contactEmail", "instagram", "tiktok", "announcementAr", "announcementEn",
  "heroTitleAr", "heroTitleEn", "heroBodyAr", "heroBodyEn", "deliveryInfoAr", "deliveryInfoEn",
  "policy_shipping_ar", "policy_shipping_en", "policy_returns_ar", "policy_returns_en",
  "policy_privacy_ar", "policy_privacy_en", "policy_terms_ar", "policy_terms_en",
] as const;

export async function saveSettings(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("settings.manage");
    const values: Record<string, string> = {};
    for (const k of TEXT_KEYS) values[k] = str(fd, k).slice(0, 8000);
    values.instagram = values.instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
    values.tiktok = values.tiktok.replace(/^@/, "").replace(/^https?:\/\/(www\.)?tiktok\.com\/@?/, "").replace(/\/$/, "");
    const wa = str(fd, "whatsapp").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, "").replace(/^00/, "").replace(/^0(5\d{8})$/, "966$1");
    if (wa && !/^\d{9,15}$/.test(wa)) throw new Error("رقم واتساب غير صحيح. اكتبيه بالصيغة الدولية مثل 9665XXXXXXXX.");
    values.whatsapp = wa;
    values.shippingFee = String(sar(fd, "shippingFee", 0));
    values.freeShippingThreshold = String(sar(fd, "freeShippingThreshold", 0));
    const low = Number(str(fd, "lowStockThreshold") || 3);
    if (!Number.isInteger(low) || low < 0) throw new Error("حد المخزون المنخفض يجب أن يكون رقماً صحيحاً.");
    values.lowStockThreshold = String(low);
    const logo = str(fd, "logoUrl");
    values.logoUrl = logo && /^\/(uploads|brand)\//.test(logo) ? logo : "";
    if (!values.storeNameAr) throw new Error("اكتبي اسم المتجر.");
    await prisma.$transaction(Object.entries(values).map(([key, value]) => prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } })));
    refreshStore();
    return ok("تم حفظ الإعدادات.");
  } catch (e) {
    return fail(e);
  }
}
