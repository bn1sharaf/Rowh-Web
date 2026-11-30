"use server";

import type { ActionResult } from "@/components/admin/forms";
import { requireAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isStatus, statusLabels } from "@/lib/order-status";
import { normaliseSaudiPhone } from "@/lib/validation";
import { fail, ok, str } from "./util";

export async function updateOrderStatus(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("orders.update");
    const id = str(fd, "id");
    const status = str(fd, "status");
    const note = str(fd, "note").slice(0, 500);
    if (!isStatus(status)) throw new Error("اختاري حالة صحيحة.");
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
      if (order.status === status) throw new Error("الطلب في هذه الحالة بالفعل.");
      // Cancelling returns the reserved stock; re-opening a cancelled order reserves it again.
      const restock = status === "CANCELLED" ? 1 : order.status === "CANCELLED" ? -1 : 0;
      if (restock) {
        for (const it of order.items) {
          if (!it.productId) continue;
          const change = restock * it.quantity;
          let resulting: number;
          if (it.variantId) {
            if (change < 0) {
              const r = await tx.productVariant.updateMany({ where: { id: it.variantId, stock: { gte: -change } }, data: { stock: { increment: change } } });
              if (r.count !== 1) throw new Error(`لا يوجد مخزون كافٍ من «${it.nameAr}» لإعادة فتح الطلب.`);
            } else await tx.productVariant.update({ where: { id: it.variantId }, data: { stock: { increment: change } } });
            resulting = (await tx.productVariant.findUnique({ where: { id: it.variantId } }))?.stock ?? 0;
          } else {
            if (change < 0) {
              const r = await tx.product.updateMany({ where: { id: it.productId, stock: { gte: -change } }, data: { stock: { increment: change } } });
              if (r.count !== 1) throw new Error(`لا يوجد مخزون كافٍ من «${it.nameAr}» لإعادة فتح الطلب.`);
            } else await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: change } } });
            resulting = (await tx.product.findUnique({ where: { id: it.productId } }))?.stock ?? 0;
          }
          await tx.product.update({ where: { id: it.productId }, data: { soldCount: { increment: -change } } });
          await tx.stockAdjustment.create({
            data: { productId: it.productId, variantId: it.variantId, change, resulting, reason: `${change > 0 ? "إلغاء" : "إعادة فتح"} طلب ${order.number}`, by: admin.name },
          });
        }
      }
      await tx.order.update({ where: { id }, data: { status, history: { create: { status, note, by: admin.name } } } });
    });
    return ok(`تم تغيير الحالة إلى «${statusLabels[status].ar}».`);
  } catch (e) {
    return fail(e);
  }
}

export async function addOrderNote(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("orders.update");
    const body = str(fd, "body").slice(0, 1000);
    if (!body) throw new Error("اكتبي الملاحظة.");
    await prisma.orderNote.create({ data: { orderId: str(fd, "id"), body, by: admin.name } });
    return ok("تمت إضافة الملاحظة.");
  } catch (e) {
    return fail(e);
  }
}

export async function updateOrderCustomer(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAction("orders.editCustomer");
    const id = str(fd, "id");
    const phone = normaliseSaudiPhone(str(fd, "phone"));
    if (!phone) throw new Error("رقم الجوال غير صحيح.");
    const data = {
      customerName: str(fd, "customerName"),
      phone,
      city: str(fd, "city"),
      district: str(fd, "district"),
      address: str(fd, "address"),
      notes: str(fd, "notes"),
    };
    if (data.customerName.length < 2 || data.city.length < 2 || data.address.length < 4) throw new Error("أكملي الاسم والمدينة والعنوان.");
    await prisma.order.update({ where: { id }, data: { ...data, history: { create: { status: (await prisma.order.findUniqueOrThrow({ where: { id } })).status, note: "تعديل بيانات العميلة", by: admin.name } } } });
    return ok("تم حفظ بيانات العميلة.");
  } catch (e) {
    return fail(e);
  }
}
