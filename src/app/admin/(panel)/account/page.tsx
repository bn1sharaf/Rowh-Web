import { changeOwnPassword } from "@/app/admin/actions/auth";
import { ActionForm, Field, SubmitButton } from "@/components/admin/forms";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { roleLabels } from "@/lib/permissions";

export default async function AccountPage() {
  const me = await requirePage("dashboard.view");
  return (
    <>
      <PageHeader title="حسابي" description={`${me.name} · ${roleLabels[me.role]}`} />
      <Panel title="تغيير كلمة المرور" className="max-w-lg">
        <ActionForm action={changeOwnPassword} resetOnSuccess className="space-y-4">
          <Field label="كلمة المرور الحالية" name="current" type="password" dir="ltr" required />
          <Field label="كلمة المرور الجديدة" name="next" type="password" dir="ltr" hint="١٠ أحرف على الأقل. تغييرها يُنهي الجلسات المفتوحة على الأجهزة الأخرى." required />
          <SubmitButton className="btn btn-primary min-h-10 text-sm">تغيير كلمة المرور</SubmitButton>
        </ActionForm>
      </Panel>
    </>
  );
}
