"use server";
import { db } from "@/lib/db";
import { requireAction } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { VIRTUAL_COLLECTIONS } from "@/lib/constants";
import type { ActionResult } from "@/components/admin/forms";
import { bool, fail, numOr, ok, refreshStore, str } from "./util";

export async function saveCategory(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("categories");
    const id = str(fd, "id");
    const name = str(fd, "name");
    if (name.length < 2) return { ok: false, error: "اكتبي اسم التصنيف" };
    const slug = slugify(str(fd, "slug") || name);
    if (VIRTUAL_COLLECTIONS[slug]) return { ok: false, error: "هذا الرابط محجوز لمجموعة تلقائية" };
    const data = { name, slug, description: str(fd, "description").slice(0, 600), image: str(fd, "image") || null, seoTitle: str(fd, "seoTitle") || null, seoDescription: str(fd, "seoDescription") || null, visible: bool(fd, "visible"), sortOrder: numOr(fd, "sortOrder", 0)! };
    if (id) await db.category.update({ where: { id }, data });
    else await db.category.create({ data });
    refreshStore();
    return ok(id ? "تم حفظ التصنيف" : "تمت إضافة التصنيف");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await requireAction("categories");
    await db.category.delete({ where: { id } }); // products stay, only the link is removed
    refreshStore();
    return ok("تم حذف التصنيف");
  } catch (e) {
    return fail(e);
  }
}
