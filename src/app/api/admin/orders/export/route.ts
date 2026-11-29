import { db } from "@/lib/db";
import { getAdmin, can } from "@/lib/auth";
import { orderWhere } from "@/lib/orderQuery";
import { statusLabel } from "@/lib/constants";
import { displayPhone } from "@/lib/format";

const esc = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s; // CSV injection guard
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const admin = await getAdmin();
  if (!admin || !can(admin.role, "orders")) return new Response("Unauthorized", { status: 401 });
  const u = new URL(req.url);
  const f = Object.fromEntries(u.searchParams.entries());
  const orders = await db.order.findMany({ where: orderWhere(f), orderBy: { createdAt: "desc" }, include: { items: true } });
  const head = ["رقم الطلب", "التاريخ", "الحالة", "العميلة", "الجوال", "المدينة", "الحي", "العنوان", "المنتجات", "أسماء التطريز", "المجموع الفرعي", "التطريز", "الخصم", "كود الخصم", "الشحن", "الإجمالي", "ملاحظات العميلة"];
  const rows = orders.map((o) => [
    o.number, o.createdAt.toISOString().replace("T", " ").slice(0, 16), statusLabel(o.status), o.customerName, displayPhone(o.phone), o.city, o.district, o.address,
    o.items.map((i) => `${i.productName}${i.variantName ? ` (${i.variantName})` : ""} x${i.quantity}`).join(" | "),
    o.items.filter((i) => i.embroideryName).map((i) => i.embroideryName).join(" | "),
    o.subtotal, o.embroideryFee, o.discount, o.couponCode ?? "", o.shippingFee, o.total, o.notes,
  ]);
  const csv = "﻿" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="rowh-orders-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}
