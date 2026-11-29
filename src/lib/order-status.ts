export const ORDER_STATUSES = ["NEW", "PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const statusLabels: Record<OrderStatus, { ar: string; en: string }> = {
  NEW: { ar: "جديد", en: "New" },
  PENDING_CONFIRMATION: { ar: "بانتظار التأكيد", en: "Pending confirmation" },
  CONFIRMED: { ar: "مؤكد", en: "Confirmed" },
  PREPARING: { ar: "قيد التجهيز", en: "Preparing" },
  READY: { ar: "جاهز للشحن", en: "Ready for shipment" },
  SHIPPED: { ar: "تم الشحن", en: "Shipped" },
  DELIVERED: { ar: "تم التوصيل", en: "Delivered" },
  CANCELLED: { ar: "ملغي", en: "Cancelled" },
};

/** Tailwind classes for the status pill. */
export const statusTone: Record<OrderStatus, string> = {
  NEW: "bg-plum-800 text-paper",
  PENDING_CONFIRMATION: "bg-[#f3e4c9] text-[#7a5a1f]",
  CONFIRMED: "bg-plum-100 text-plum-800",
  PREPARING: "bg-blush text-plum-900",
  READY: "bg-[#e4ebdc] text-sage",
  SHIPPED: "bg-[#dfe8f1] text-[#35577a]",
  DELIVERED: "bg-sage text-paper",
  CANCELLED: "bg-line text-muted line-through",
};

export function isStatus(v: unknown): v is OrderStatus {
  return typeof v === "string" && (ORDER_STATUSES as readonly string[]).includes(v);
}
