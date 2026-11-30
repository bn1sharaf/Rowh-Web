import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logout } from "@/app/admin/actions/auth";
import { AdminShell, type NavItem } from "@/components/admin/shell";
import { getAdmin } from "@/lib/auth";
import { can, roleLabels, type Permission } from "@/lib/permissions";

export const metadata: Metadata = { title: { absolute: "لوحة تحكم روح" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const NAV: (NavItem & { perm: Permission })[] = [
  { href: "/admin", label: "نظرة عامة", perm: "dashboard.view" },
  { href: "/admin/orders", label: "الطلبات", perm: "orders.view" },
  { href: "/admin/products", label: "المنتجات", perm: "products.manage" },
  { href: "/admin/categories", label: "التصنيفات", perm: "categories.manage" },
  { href: "/admin/inventory", label: "المخزون", perm: "inventory.view" },
  { href: "/admin/customers", label: "العملاء", perm: "customers.view" },
  { href: "/admin/marketing", label: "التسويق", perm: "marketing.manage" },
  { href: "/admin/settings", label: "إعدادات المتجر", perm: "settings.manage" },
  { href: "/admin/users", label: "المستخدمون", perm: "users.manage" },
  { href: "/admin/account", label: "حسابي", perm: "dashboard.view" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const nav = NAV.filter((n) => can(admin.role, n.perm)).map(({ href, label }) => ({ href, label }));
  return (
    <AdminShell nav={nav} user={{ name: admin.name, role: roleLabels[admin.role] }} logout={logout}>
      {children}
    </AdminShell>
  );
}
