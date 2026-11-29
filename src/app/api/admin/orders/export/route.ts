import { requireAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { statusLabels, isStatus } from "@/lib/order-status";
import { orderWhere } from "@/lib/order-query";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  // Prevent spreadsheet formula injection from customer-entered text.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  try {
    await requireAction("orders.export");
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: (e as Error).message === "FORBIDDEN" ? 403 : 401 });
  }
  const sp = new URL(req.url).searchParams;
  const orders = await prisma.order.findMany({
    where: orderWhere({ q: sp.get("q") ?? undefined, status: sp.get("status") ?? undefined, from: sp.get("from") ?? undefined, to: sp.get("to") ?? undefined }),
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 10000,
  });
  const head = ["رقم الطلب", "التاريخ", "الحالة", "العميلة", "الجوال", "المدينة", "الحي", "العنوان", "المنتجات", "أسماء التطريز", "المجموع الفرعي", "الخصم", "كود الخصم", "الشحن", "الإجمالي (ر.س)", "ملاحظات"];
  const rows = orders.map((o) => [
    o.number,
    o.createdAt.toISOString(),
    isStatus(o.status) ? statusLabels[o.status].ar : o.status,
    o.customerName,
    o.phone,
    o.city,
    o.district,
    o.address,
    o.items.map((i) => `${i.nameAr}${i.variantNameAr ? ` (${i.variantNameAr})` : ""} ×${i.quantity}`).join(" | "),
    o.items.filter((i) => i.embroideryName).map((i) => i.embroideryName).join(" | "),
    o.subtotal / 100,
    o.discount / 100,
    o.couponCode ?? "",
    o.shippingFee / 100,
    o.total / 100,
    o.notes,
  ]);
  const csv = "﻿" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="rowh-orders-${date}.csv"`, "Cache-Control": "no-store" } });
}
