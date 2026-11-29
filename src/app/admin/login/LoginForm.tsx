"use client";
import { ActionForm, Submit } from "@/components/admin/forms";
import { login } from "../actions/auth";

export function LoginForm() {
  return (
    <ActionForm action={login} className="mt-8 space-y-4">
      <div>
        <label htmlFor="email" className="label">البريد الإلكتروني</label>
        <input id="email" name="email" type="email" required autoComplete="username" dir="ltr" className="input text-right" />
      </div>
      <div>
        <label htmlFor="password" className="label">كلمة المرور</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" dir="ltr" className="input text-right" />
      </div>
      <Submit className="btn-primary w-full" pendingText="جارٍ الدخول…">دخول</Submit>
    </ActionForm>
  );
}
