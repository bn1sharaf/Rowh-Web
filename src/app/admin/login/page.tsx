import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "تسجيل الدخول", robots: { index: false, follow: false } };

export default async function Login() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="grid min-h-screen place-items-center bg-plum-900 p-4">
      <div className="pattern-bg pointer-events-none fixed inset-0 opacity-[.05] invert" />
      <div className="relative w-full max-w-sm rounded-3xl bg-ivory p-8 shadow-lift">
        <Image src="/brand/lockup-plum.png" alt="روح" width={360} height={333} className="mx-auto h-20 w-auto" priority />
        <h1 className="mt-6 text-center font-display text-2xl text-plum-800">لوحة تحكم المتجر</h1>
        <p className="mt-1 text-center text-sm text-ink-muted">سجلي الدخول لإدارة الطلبات والمنتجات</p>
        <LoginForm />
      </div>
    </div>
  );
}
