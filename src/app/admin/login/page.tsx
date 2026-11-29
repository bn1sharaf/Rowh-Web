import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions/auth";
import { ActionForm, Field, SubmitButton } from "@/components/admin/forms";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: { absolute: "تسجيل الدخول | لوحة تحكم روح" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div dir="rtl" lang="ar" className="girih grid min-h-dvh place-items-center bg-linen px-4">
      <div className="w-full max-w-sm rounded-[2rem] border border-line bg-paper p-8 shadow-[0_30px_60px_-40px_rgba(61,12,49,0.5)]">
        <Image src="/brand/logo-plum.png" alt="روح" width={1120} height={1012} className="mx-auto h-16 w-auto" />
        <h1 className="mt-6 text-center font-display text-2xl">لوحة التحكم</h1>
        <ActionForm action={login} className="mt-6 space-y-4">
          <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" required />
          <Field label="كلمة المرور" name="password" type="password" dir="ltr" required />
          <SubmitButton className="btn btn-primary w-full" pendingText="جارٍ الدخول…">
            دخول
          </SubmitButton>
        </ActionForm>
      </div>
    </div>
  );
}
