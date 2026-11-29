export const ORDER_STATUSES = [
  { key: "NEW", label: "جديد", tone: "plum" },
  { key: "PENDING", label: "بانتظار التأكيد", tone: "amber" },
  { key: "CONFIRMED", label: "مؤكد", tone: "blue" },
  { key: "PREPARING", label: "قيد التجهيز", tone: "violet" },
  { key: "READY", label: "جاهز للشحن", tone: "teal" },
  { key: "SHIPPED", label: "تم الشحن", tone: "sky" },
  { key: "DELIVERED", label: "تم التسليم", tone: "green" },
  { key: "CANCELLED", label: "ملغي", tone: "red" },
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number]["key"];
export const statusLabel = (k: string) => ORDER_STATUSES.find((s) => s.key === k)?.label ?? k;
export const statusTone = (k: string) => ORDER_STATUSES.find((s) => s.key === k)?.tone ?? "plum";

export const ROLES = {
  OWNER: "المالكة",
  MANAGER: "مديرة متجر",
  STAFF: "موظفة طلبات",
} as const;
export type Role = keyof typeof ROLES;

/** What each role may touch. OWNER may do everything. */
export const PERMISSIONS: Record<string, Role[]> = {
  dashboard: ["OWNER", "MANAGER", "STAFF"],
  orders: ["OWNER", "MANAGER", "STAFF"],
  customers: ["OWNER", "MANAGER", "STAFF"],
  products: ["OWNER", "MANAGER"],
  categories: ["OWNER", "MANAGER"],
  inventory: ["OWNER", "MANAGER"],
  marketing: ["OWNER", "MANAGER"],
  settings: ["OWNER"],
  users: ["OWNER"],
  editCustomer: ["OWNER", "MANAGER"],
};

export const VIRTUAL_COLLECTIONS: Record<string, { name: string; description: string }> = {
  "best-sellers": { name: "الأكثر مبيعاً", description: "القطع التي اختارتها عميلاتنا أكثر من غيرها، هدايا أثبتت مكانها في القلوب." },
  "new-arrivals": { name: "وصل حديثاً", description: "أحدث ما خرج من مشغل روح، تصاميم جديدة بنفس العناية." },
};
