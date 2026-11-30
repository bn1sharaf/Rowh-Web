"use server";

import type { ActionResult } from "@/components/admin/forms";
import { requireAction } from "@/lib/auth";
import { isVirtual } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { bool, fail, int, ok, refreshStore, slugify, str } from "./util";
import { IMAGE_URL_RE } from "@/lib/uploads";

export async function saveCategory(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("categories.manage");
    const id = str(fd, "id") || null;
    const nameAr = str(fd, "nameAr");
    if (nameAr.length < 2) throw new Error("اكتبي اسم التصنيف.");
    const slug = slugify(str(fd, "slug") || str(fd, "nameEn") || nameAr);
    if (!slug) throw new Error("اكتبي رابط التصنيف.");
    if (isVirtual(slug)) throw new Error("هذا الرابط محجوز لمجموعة تلقائية.");
    const image = str(fd, "image");
    const data = {
      nameAr,
      nameEn: str(fd, "nameEn"),
      slug,
      descriptionAr: str(fd, "descriptionAr"),
      descriptionEn: str(fd, "descriptionEn"),
      image: image && IMAGE_URL_RE.test(image) ? image : null,
      seoTitleAr: str(fd, "seoTitleAr") || null,
      seoTitleEn: str(fd, "seoTitleEn") || null,
      seoDescAr: str(fd, "seoDescAr") || null,
      seoDescEn: str(fd, "seoDescEn") || null,
      visible: bool(fd, "visible"),
      sortOrder: int(fd, "sortOrder", 0)!,
    };
    if (id) await prisma.category.update({ where: { id }, data });
    else await prisma.category.create({ data });
    refreshStore();
    return ok(id ? "تم حفظ التصنيف." : "تمت إضافة التصنيف.");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCategory(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await requireAction("categories.manage");
    await prisma.category.delete({ where: { id: str(fd, "id") } });
    refreshStore();
    return ok("تم حذف التصنيف. المنتجات نفسها لم تُحذف.");
  } catch (e) {
    return fail(e);
  }
}
