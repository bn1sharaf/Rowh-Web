"use client";
import { useState } from "react";
import { ActionForm, Submit } from "@/components/admin/forms";
import { Badge, Card, Table, abtnOutline, abtnPrimary, ainput, alabel } from "@/components/admin/ui";
import { ROLES } from "@/lib/constants";
import { dateAr } from "@/lib/format";
import { saveUser } from "@/app/admin/actions/settings";

type U = { id: string; name: string; email: string; role: string; active: boolean; lastLoginAt: string | null };
export function UsersManager({ users, meId }: { users: U[]; meId: string }) {
  const [edit, setEdit] = useState<U | "new" | null>(null);
  const u = edit === "new" ? null : edit;
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card pad={false} className="xl:col-span-2" title="الحسابات" actions={<button onClick={() => setEdit("new")} className="text-sm text-plum-700">+ مستخدم جديد</button>}>
        <Table>
          <thead><tr><th>الاسم</th><th>البريد</th><th>الصلاحية</th><th>آخر دخول</th><th>الحالة</th><th></th></tr></thead>
          <tbody>{users.map((x) => (
            <tr key={x.id}><td>{x.name}{x.id === meId && <span className="mr-1 text-xs text-ink-muted">(أنتِ)</span>}</td><td dir="ltr" className="text-right">{x.email}</td><td>{ROLES[x.role as keyof typeof ROLES]}</td><td className="text-xs">{x.lastLoginAt ? dateAr(x.lastLoginAt) : "—"}</td><td>{x.active ? <Badge tone="green">نشط</Badge> : <Badge tone="gray">موقوف</Badge>}</td><td><button onClick={() => setEdit(x)} className="text-sm text-plum-700">تعديل</button></td></tr>
          ))}</tbody>
        </Table>
      </Card>
      {edit && (
        <Card title={u ? `تعديل ${u.name}` : "مستخدم جديد"}>
          <ActionForm key={u?.id ?? "new"} action={saveUser} className="space-y-3" onSuccess={() => setEdit(null)}>
            {u && <input type="hidden" name="id" value={u.id} />}
            <div><label className={alabel}>الاسم</label><input name="name" defaultValue={u?.name} required className={ainput} /></div>
            <div><label className={alabel}>البريد</label><input name="email" type="email" defaultValue={u?.email} required dir="ltr" className={ainput} /></div>
            <div><label className={alabel}>الصلاحية</label><select name="role" defaultValue={u?.role ?? "STAFF"} className={ainput}>{Object.entries(ROLES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            <div><label className={alabel}>{u ? "كلمة مرور جديدة (اتركيها فارغة للإبقاء)" : "كلمة المرور"}</label><input name="password" type="password" minLength={10} autoComplete="new-password" dir="ltr" className={ainput} /></div>
            <label className="flex items-center gap-2 text-sm"><input name="active" type="checkbox" defaultChecked={u?.active ?? true} className="accent-plum-700" /> الحساب نشط</label>
            <div className="flex gap-2"><Submit className={abtnPrimary}>حفظ</Submit><button type="button" onClick={() => setEdit(null)} className={abtnOutline}>إلغاء</button></div>
          </ActionForm>
        </Card>
      )}
    </div>
  );
}
