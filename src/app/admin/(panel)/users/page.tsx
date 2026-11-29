import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { UsersManager } from "./UsersManager";

export const metadata = { title: "المستخدمون" };
export default async function Users() {
  const me = await requirePage("users");
  const users = await db.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true } });
  return (<><PageHeader title="المستخدمون والصلاحيات" description="المالكة: كل شيء · مديرة المتجر: المنتجات والطلبات والتسويق · موظفة الطلبات: الطلبات والعملاء فقط" /><UsersManager users={users.map((u) => ({ ...u, lastLoginAt: u.lastLoginAt?.toISOString() ?? null }))} meId={me.id} /></>);
}
