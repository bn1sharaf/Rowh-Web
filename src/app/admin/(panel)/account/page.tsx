import { requirePage } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { Card, PageHeader } from "@/components/admin/ui";
import { PasswordForm } from "./PasswordForm";

export const metadata = { title: "حسابي" };
export default async function Account() {
  const me = await requirePage("dashboard");
  return (
    <>
      <PageHeader title="حسابي" description={`${me.email} · ${ROLES[me.role]}`} />
      <div className="max-w-md"><Card title="تغيير كلمة المرور"><PasswordForm /></Card></div>
    </>
  );
}
