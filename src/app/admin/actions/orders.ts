"use server";
import { db } from "@/lib/db";
import { requireAction } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/constants";
import { normalizePhone } from "@/lib/format";
import type { ActionResult } from "@/components/admin/forms";
import { fail, ok, str } from "./util";

export async function updateOrderStatus(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("orders");
    const id = str(fd, "id");
    const status = str(fd, "status");
    const note = str(fd, "note").slice(0, 300);
    if (!ORDER_STATUSES.some((s) => s.key === status)) return { ok: false, error: "حالة غير صحيحة" };
    await db.$transaction(async (tx) => {
      const o = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
      if (o.status === status) throw new Error("الطلب بهذه الحالة مسبقاً");
      // Cancelling returns stock; reopening a cancelled order takes it again.
      if (status === "CANCELLED" || o.status === "CANCELLED") {
        const dir = status === "CANCELLED" ? 1 : -1;
        for (const it of o.items) {
          if (!it.productId) continue;
          const exists = await tx.product.findUnique({ where: { id: it.productId } });
          if (!exists) continue;
          if (it.variantId) {
            const v = await tx.productVariant.findUnique({ where: { id: it.variantId } });
            if (!v) continue;
            if (dir < 0 && v.stock < it.quantity) throw new Error(`لا يكفي مخزون «${it.productName} - ${v.name}» لإعادة فتح الطلب`);
            const nv = await tx.productVariant.update({ where: { id: v.id }, data: { stock: { increment: dir * it.quantity } } });
            await tx.stockAdjustment.create({ data: { productId: it.productId, variantId: v.id, change: dir * it.quantity, resulting: nv.stock, reason: dir > 0 ? `إلغاء الطلب ${o.number}` : `إعادة فتح الطلب ${o.number}`, by: admin.name } });
          } else {
            if (dir < 0 && exists.stock < it.quantity) throw new Error(`لا يكفي مخزون «${it.productName}» لإعادة فتح الطلب`);
            const np = await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: dir * it.quantity } } });
            await tx.stockAdjustment.create({ data: { productId: it.productId, change: dir * it.quantity, resulting: np.stock, reason: dir > 0 ? `إلغاء الطلب ${o.number}` : `إعادة فتح الطلب ${o.number}`, by: admin.name } });
          }
          await tx.product.update({ where: { id: it.productId }, data: { soldCount: { increment: -dir * it.quantity } } });
        }
      }
      if ((status === "CANCELLED" || o.status === "CANCELLED") && o.couponCode)
        await tx.coupon.updateMany({ where: { code: o.couponCode }, data: { usedCount: { increment: status === "CANCELLED" ? -1 : 1 } } });
      await tx.order.update({ where: { id }, data: { status, history: { create: { status, note, by: admin.name } } } });
    });
    return ok("تم تحديث حالة الطلب");
  } catch (e) {
    return fail(e);
  }
}

export async function addOrderNote(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("orders");
    const body = str(fd, "body").slice(0, 1000);
    if (!body) return { ok: false, error: "اكتبي الملاحظة" };
    await db.orderNote.create({ data: { orderId: str(fd, "id"), body, by: admin.name } });
    return ok("أضيفت الملاحظة");
  } catch (e) {
    return fail(e);
  }
}

export async function updateOrderCustomer(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("editCustomer");
    const phone = normalizePhone(str(fd, "phone"));
    if (!phone) return { ok: false, error: "رقم الجوال غير صحيح" };
    const data = { customerName: str(fd, "customerName"), phone, city: str(fd, "city"), district: str(fd, "district"), address: str(fd, "address") };
    if (Object.values(data).some((v) => !v)) return { ok: false, error: "كل الحقول مطلوبة" };
    await db.order.update({ where: { id: str(fd, "id") }, data: { ...data, internalNotes: { create: { body: "عُدّلت بيانات التوصيل", by: admin.name } } } });
    return ok("تم حفظ بيانات العميلة");
  } catch (e) {
    return fail(e);
  }
}
