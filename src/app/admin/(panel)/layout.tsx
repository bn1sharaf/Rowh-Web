import type { Metadata } from "next";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PERMISSIONS } from "@/lib/constants";

export const metadata: Metadata = { title: { default: "لوحة التحكم", template: "%s | لوحة تحكم روح" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePage("dashboard");
  const newOrders = await db.order.count({ where: { status: { in: ["NEW", "PENDING"] } } });
  const allowed = Object.fromEntries(Object.entries(PERMISSIONS).map(([k, roles]) => [k, roles.includes(admin.role)]));
  return <AdminShell admin={admin} allowed={allowed} newOrders={newOrders}>{children}</AdminShell>;
}
