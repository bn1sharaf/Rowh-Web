"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconClose, IconMenu } from "@/components/icons";

export type NavItem = { href: string; label: string };

export function AdminShell({ nav, user, logout, children }: { nav: NavItem[]; user: { name: string; role: string }; logout: () => Promise<void>; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/admin" className="flex items-center gap-3">
          <Image src="/brand/logo-light.png" alt="روح" width={1120} height={1012} className="h-10 w-auto" />
          <span className="text-sm text-plum-100/70">لوحة التحكم</span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full text-paper lg:hidden" aria-label="إغلاق القائمة">
          <IconClose />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3" aria-label="لوحة التحكم">
        <ul className="space-y-1">
          {nav.map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active(n.href) ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-xl px-3 text-[0.95rem] transition-colors ${active(n.href) ? "bg-paper/12 text-paper" : "text-plum-100/75 hover:bg-paper/6 hover:text-paper"}`}
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-paper/10 p-4 text-sm">
        <p className="text-paper">{user.name}</p>
        <p className="text-plum-100/60">{user.role}</p>
        <div className="mt-3 flex gap-3">
          <Link href="/" target="_blank" className="text-gold-soft underline underline-offset-4">
            عرض المتجر
          </Link>
          <form action={logout}>
            <button className="text-plum-100/80 underline underline-offset-4 hover:text-paper">تسجيل الخروج</button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div dir="rtl" lang="ar" className="min-h-dvh bg-linen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh bg-plum-900 lg:block">{sidebar}</aside>
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-plum-950/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside className={`absolute inset-y-0 start-0 w-72 bg-plum-900 transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>{sidebar}</aside>
      </div>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-linen/90 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full text-plum-800" aria-label="القائمة">
            <IconMenu />
          </button>
          <span className="font-display text-plum-900">لوحة تحكم روح</span>
          <span className="size-10" />
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
