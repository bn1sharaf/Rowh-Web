"use server";
import { db } from "@/lib/db";
import { requireAction } from "@/lib/auth";
import type { ActionResult } from "@/components/admin/forms";
import { bool, fail, numOr, ok, refreshStore, str } from "./util";

export async function saveCoupon(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing");
    const id = str(fd, "id");
    const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return { ok: false, error: "الكود: ٣ إلى ٣٠ حرفاً إنجليزياً أو أرقام" };
    const type = str(fd, "type") === "FIXED" ? "FIXED" : "PERCENT";
    const value = numOr(fd, "value", 0)!;
    if (value <= 0 || (type === "PERCENT" && value > 100)) return { ok: false, error: "قيمة الخصم غير صحيحة" };
    const exp = str(fd, "expiresAt");
    const data = { code, type, value, minOrder: numOr(fd, "minOrder", 0)!, usageLimit: numOr(fd, "usageLimit", null), expiresAt: exp ? new Date(exp + "T23:59:59") : null, active: bool(fd, "active") };
    if (id) await db.coupon.update({ where: { id }, data });
    else await db.coupon.create({ data });
    return ok(id ? "تم حفظ الكود" : "تم إنشاء كود الخصم");
  } catch (e) {
    return fail(e);
  }
}

export async function saveBanner(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing");
    const id = str(fd, "id");
    const link = str(fd, "link") || "/shop";
    if (!link.startsWith("/") && !link.startsWith("https://")) return { ok: false, error: "الرابط يجب أن يبدأ بـ / أو https://" };
    const data = { placement: "PROMO", title: str(fd, "title"), subtitle: str(fd, "subtitle"), image: str(fd, "image") || null, link, ctaLabel: str(fd, "ctaLabel") || "تسوقي الآن", active: bool(fd, "active"), sortOrder: numOr(fd, "sortOrder", 0)! };
    if (!data.title) return { ok: false, error: "اكتبي عنوان البانر" };
    if (id) await db.banner.update({ where: { id }, data });
    else await db.banner.create({ data });
    refreshStore();
    return ok("تم حفظ البانر");
  } catch (e) {
    return fail(e);
  }
}

export async function saveTestimonial(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("marketing");
    const id = str(fd, "id");
    const data = { name: str(fd, "name"), city: str(fd, "city"), body: str(fd, "body").slice(0, 600), rating: Math.min(5, Math.max(1, numOr(fd, "rating", 5)!)), active: bool(fd, "active"), sortOrder: numOr(fd, "sortOrder", 0)! };
    if (!data.name || !data.body) return { ok: false, error: "الاسم والتقييم مطلوبان" };
    if (id) await db.testimonial.update({ where: { id }, data });
    else await db.testimonial.create({ data });
    refreshStore();
    return ok("تم حفظ التقييم");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteMarketing(kind: "coupon" | "banner" | "testimonial", id: string): Promise<ActionResult> {
  try {
    await requireAction("marketing");
    if (kind === "coupon") await db.coupon.delete({ where: { id } });
    if (kind === "banner") await db.banner.delete({ where: { id } });
    if (kind === "testimonial") await db.testimonial.delete({ where: { id } });
    refreshStore();
    return ok("تم الحذف");
  } catch (e) {
    return fail(e);
  }
}
