"use server";

import type { ActionResult } from "@/components/admin/forms";
import { requireAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bool, fail, int, ok, refreshStore, sar, str } from "./util";
import { IMAGE_URL_RE } from "@/lib/uploads";

export async function saveCoupon(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing.manage");
    const id = str(fd, "id") || null;
    const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) throw new Error("الكود من ٣ إلى ٣٠ حرفاً إنجليزياً أو رقماً.");
    const type = str(fd, "type") === "FIXED" ? "FIXED" : "PERCENT";
    const value = type === "PERCENT" ? int(fd, "value", null) : sar(fd, "value", null);
    if (value === null || value <= 0) throw new Error("اكتبي قيمة الخصم.");
    if (type === "PERCENT" && value > 100) throw new Error("النسبة لا تتجاوز ١٠٠٪.");
    const exp = str(fd, "expiresAt");
    const data = {
      code,
      type,
      value,
      minOrder: sar(fd, "minOrder", 0)!,
      expiresAt: exp ? new Date(`${exp}T23:59:59+03:00`) : null,
      usageLimit: int(fd, "usageLimit", null),
      active: bool(fd, "active"),
    };
    if (id) await prisma.coupon.update({ where: { id }, data });
    else await prisma.coupon.create({ data });
    return ok(id ? "تم حفظ الكود." : "تمت إضافة الكود.");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCoupon(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing.manage");
    await prisma.coupon.delete({ where: { id: str(fd, "id") } });
    return ok("تم حذف الكود.");
  } catch (e) {
    return fail(e);
  }
}

export async function saveBanner(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing.manage");
    const id = str(fd, "id") || null;
    const titleAr = str(fd, "titleAr");
    if (titleAr.length < 2) throw new Error("اكتبي عنوان البانر.");
    const link = str(fd, "link") || "/shop";
    if (!link.startsWith("/") || link.startsWith("//")) throw new Error("الرابط يجب أن يكون صفحة داخل المتجر، مثل /c/prayer-mats");
    const image = str(fd, "image");
    const data = {
      titleAr,
      titleEn: str(fd, "titleEn"),
      subtitleAr: str(fd, "subtitleAr"),
      subtitleEn: str(fd, "subtitleEn"),
      ctaAr: str(fd, "ctaAr") || "تسوّقي الآن",
      ctaEn: str(fd, "ctaEn") || "Shop now",
      link,
      image: image && IMAGE_URL_RE.test(image) ? image : null,
      active: bool(fd, "active"),
      sortOrder: int(fd, "sortOrder", 0)!,
    };
    if (id) await prisma.banner.update({ where: { id }, data });
    else await prisma.banner.create({ data });
    refreshStore();
    return ok("تم حفظ البانر.");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteBanner(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing.manage");
    await prisma.banner.delete({ where: { id: str(fd, "id") } });
    refreshStore();
    return ok("تم حذف البانر.");
  } catch (e) {
    return fail(e);
  }
}

export async function saveTestimonial(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing.manage");
    const id = str(fd, "id") || null;
    const name = str(fd, "name");
    const body = str(fd, "body");
    if (name.length < 2 || body.length < 5) throw new Error("اكتبي اسم العميلة ونص التقييم.");
    const data = { name, city: str(fd, "city"), body, rating: Math.min(5, Math.max(1, int(fd, "rating", 5)!)), active: bool(fd, "active"), sortOrder: int(fd, "sortOrder", 0)! };
    if (id) await prisma.testimonial.update({ where: { id }, data });
    else await prisma.testimonial.create({ data });
    refreshStore();
    return ok("تم حفظ التقييم.");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteTestimonial(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing.manage");
    await prisma.testimonial.delete({ where: { id: str(fd, "id") } });
    refreshStore();
    return ok("تم حذف التقييم.");
  } catch (e) {
    return fail(e);
  }
}
