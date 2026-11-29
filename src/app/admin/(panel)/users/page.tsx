import { saveUser } from "@/app/admin/actions/auth";
import { ActionForm, Check, Field, SubmitButton } from "@/components/admin/forms";
import { dateFmt, PageHeader, Panel } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ROLES, roleLabels } from "@/lib/permissions";

type U = { id: string; email: string; name: string; role: string; active: boolean };

function UserFields({ u, self }: { u?: U; self?: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {u && <input type="hidden" name="id" value={u.id} />}
      <Field label="الاسم" name="name" defaultValue={u?.name} required />
      <Field label="البريد الإلكتروني" name="email" defaultValue={u?.email} type="email" dir="ltr" required />
      <div>
        <label className="mb-1.5 block text-sm text-muted" htmlFor={`role-${u?.id ?? "new"}`}>
          الصلاحية
        </label>
        <select id={`role-${u?.id ?? "new"}`} name="role" defaultValue={u?.role ?? "STAFF"} className="field" disabled={self}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {roleLabels[r]}
            </option>
          ))}
        </select>
        {self && <input type="hidden" name="role" value="OWNER" />}
      </div>
      <Field label={u ? "كلمة مرور جديدة (اختياري)" : "كلمة المرور"} name="password" type="password" dir="ltr" hint="١٠ أحرف على الأقل" required={!u} />
      {self ? <input type="hidden" name="active" value="on" /> : <Check label="الحساب مفعّل" name="active" defaultChecked={u?.active ?? true} />}
    </div>
  );
}

export default async function UsersPage() {
  const me = await requirePage("users.manage");
  const users = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <>
      <PageHeader title="المستخدمون والصلاحيات" />
      <Panel className="mb-6">
        <ul className="space-y-1 text-sm text-muted">
          <li>
            <strong className="text-ink">المالكة:</strong> كل شيء، بما في ذلك المستخدمين والإعدادات.
          </li>
          <li>
            <strong className="text-ink">مديرة:</strong> المنتجات والتصنيفات والطلبات والمخزون والتسويق، والتصدير وتعديل بيانات العملاء.
          </li>
          <li>
            <strong className="text-ink">موظفة:</strong> عرض الطلبات وتغيير حالتها وإضافة ملاحظات، وعرض العملاء والمخزون.
          </li>
        </ul>
      </Panel>
      <div className="space-y-2">
        {users.map((u) => (
          <details key={u.id} className="group rounded-2xl border border-line bg-paper">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <span>
                {u.name} <span dir="ltr" className="text-muted">{u.email}</span>
              </span>
              <span className="flex items-center gap-3 text-xs text-muted">
                <span className="rounded-full bg-plum-100 px-2 py-0.5 text-plum-800">{roleLabels[u.role as keyof typeof roleLabels] ?? u.role}</span>
                {!u.active && <span className="rounded-full bg-line px-2 py-0.5">موقوف</span>}
                {u.lastLoginAt ? `آخر دخول ${dateFmt(u.lastLoginAt)}` : "لم يدخل بعد"}
              </span>
            </summary>
            <div className="border-t border-line p-4">
              <ActionForm action={saveUser}>
                <UserFields u={u} self={u.id === me.id} />
                <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">حفظ</SubmitButton>
              </ActionForm>
            </div>
          </details>
        ))}
      </div>
      <Panel title="مستخدم جديد" className="mt-6">
        <ActionForm action={saveUser} resetOnSuccess>
          <UserFields />
          <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">إضافة المستخدم</SubmitButton>
        </ActionForm>
      </Panel>
    </>
  );
}
