"use server";

import type { ActionResult } from "@/components/admin/forms";
import { requireAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fail, int, ok, refreshStore, str } from "./util";

/** mode "set": stock becomes the value; mode "add": value is added (negative to remove). */
export async function adjustStock(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("inventory.adjust");
    const productId = str(fd, "productId");
    const variantId = str(fd, "variantId") || null;
    const mode = str(fd, "mode") === "set" ? "set" : "add";
    const value = int(fd, "value", null);
    const reason = str(fd, "reason").slice(0, 200) || (mode === "set" ? "جرد" : "تعديل يدوي");
    if (value === null) throw new Error("اكتبي الكمية.");
    await prisma.$transaction(async (tx) => {
      const current = variantId
        ? (await tx.productVariant.findFirstOrThrow({ where: { id: variantId, productId } })).stock
        : (await tx.product.findUniqueOrThrow({ where: { id: productId } })).stock;
      const resulting = mode === "set" ? value : current + value;
      if (resulting < 0) throw new Error("لا يمكن أن يصبح المخزون أقل من صفر.");
      const change = resulting - current;
      if (change === 0) throw new Error("لم تتغير الكمية.");
      if (variantId) await tx.productVariant.update({ where: { id: variantId }, data: { stock: resulting } });
      else await tx.product.update({ where: { id: productId }, data: { stock: resulting } });
      await tx.stockAdjustment.create({ data: { productId, variantId, change, resulting, reason, by: admin.name } });
    });
    refreshStore();
    return ok("تم تحديث المخزون.");
  } catch (e) {
    return fail(e);
  }
}
