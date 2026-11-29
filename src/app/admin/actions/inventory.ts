"use server";
import { db } from "@/lib/db";
import { requireAction } from "@/lib/auth";
import type { ActionResult } from "@/components/admin/forms";
import { fail, ok, refreshStore, str } from "./util";

export async function adjustStock(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("inventory");
    const productId = str(fd, "productId");
    const variantId = str(fd, "variantId") || null;
    const mode = str(fd, "mode"); // add | set
    const qty = Math.trunc(Number(str(fd, "qty")));
    const reason = str(fd, "reason").slice(0, 120) || (mode === "set" ? "جرد" : "تعديل يدوي");
    if (!Number.isFinite(qty)) return { ok: false, error: "اكتبي رقماً صحيحاً" };
    await db.$transaction(async (tx) => {
      const current = variantId ? (await tx.productVariant.findUniqueOrThrow({ where: { id: variantId } })).stock : (await tx.product.findUniqueOrThrow({ where: { id: productId } })).stock;
      const next = mode === "set" ? qty : current + qty;
      if (next < 0) throw new Error("لا يمكن أن يصبح المخزون أقل من صفر");
      if (variantId) await tx.productVariant.update({ where: { id: variantId }, data: { stock: next } });
      else await tx.product.update({ where: { id: productId }, data: { stock: next } });
      await tx.stockAdjustment.create({ data: { productId, variantId, change: next - current, resulting: next, reason, by: admin.name } });
    });
    refreshStore();
    return ok("تم تحديث المخزون");
  } catch (e) {
    return fail(e);
  }
}
