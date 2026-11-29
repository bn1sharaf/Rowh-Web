"use client";
import { ActionForm, Submit } from "@/components/admin/forms";
import { abtnPrimary, ainput, alabel } from "@/components/admin/ui";
import { changeOwnPassword } from "@/app/admin/actions/auth";

export function PasswordForm() {
  return (
    <ActionForm action={changeOwnPassword} className="space-y-3" resetOnSuccess>
      <div><label className={alabel}>كلمة المرور الحالية</label><input name="current" type="password" required autoComplete="current-password" dir="ltr" className={ainput} /></div>
      <div><label className={alabel}>كلمة المرور الجديدة (١٠ أحرف على الأقل)</label><input name="next" type="password" required minLength={10} autoComplete="new-password" dir="ltr" className={ainput} /></div>
      <Submit className={abtnPrimary}>تغيير</Submit>
    </ActionForm>
  );
}
