"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ROLES } from "@/lib/constants";
import { logout } from "@/app/admin/actions/auth";

const NAV = [
  { href: "/admin", label: "الرئيسية", icon: "chart", perm: "dashboard" },
  { href: "/admin/orders", label: "الطلبات", icon: "receipt", perm: "orders" },
  { href: "/admin/products", label: "المنتجات", icon: "box", perm: "products" },
  { href: "/admin/categories", label: "التصنيفات", icon: "layers", perm: "categories" },
  { href: "/admin/inventory", label: "المخزون", icon: "grid", perm: "inventory" },
  { href: "/admin/customers", label: "العملاء", icon: "users", perm: "customers" },
  { href: "/admin/marketing", label: "التسويق", icon: "tag", perm: "marketing" },
  { href: "/admin/settings", label: "إعدادات المتجر", icon: "cog", perm: "settings" },
  { href: "/admin/users", label: "المستخدمون", icon: "shield", perm: "users" },
];

export function AdminShell({ admin, allowed, newOrders, children }: { admin: { name: string; email: string; role: keyof typeof ROLES }; allowed: Record<string, boolean>; newOrders: number; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (h: string) => (h === "/admin" ? path === "/admin" : path.startsWith(h));

  const nav = (
    <nav className="flex flex-col gap-0.5 px-3">
      {NAV.filter((n) => allowed[n.perm]).map((n) => (
        <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] transition ${active(n.href) ? "bg-white/10 text-white" : "text-plum-100/75 hover:bg-white/5 hover:text-white"}`}>
          <Icon name={n.icon} className="h-[18px] w-[18px]" />
          <span className="flex-1">{n.label}</span>
          {n.href === "/admin/orders" && newOrders > 0 && <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] text-white">{newOrders}</span>}
        </Link>
      ))}
    </nav>
  );
  const side = (
    <div className="flex h-full flex-col bg-plum-900 py-5">
      <div className="mb-6 flex items-center gap-3 px-6">
        <Image src="/brand/mark-white.png" alt="" width={160} height={149} className="h-9 w-auto" />
        <span className="text-sm text-plum-100/70">لوحة التحكم</span>
      </div>
      {nav}
      <div className="mt-auto space-y-1 px-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-plum-100/75 hover:bg-white/5 hover:text-white"><Icon name="eye" className="h-[18px] w-[18px]" /> عرض المتجر</Link>
        <Link href="/admin/account" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-plum-100/75 hover:bg-white/5 hover:text-white">
          <Icon name="user" className="h-[18px] w-[18px]" />
          <span className="min-w-0 flex-1"><span className="block truncate">{admin.name}</span><span className="block text-[11px] text-plum-100/50">{ROLES[admin.role]}</span></span>
        </Link>
        <form action={logout}><button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-plum-100/75 hover:bg-white/5 hover:text-white"><Icon name="logout" className="h-[18px] w-[18px]" /> تسجيل الخروج</button></form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F4EF]">
      <aside className="no-print fixed inset-y-0 right-0 hidden w-64 lg:block">{side}</aside>
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-sand-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-sand" aria-label="القائمة"><Icon name="menu" /></button>
        <Image src="/brand/mark-plum.png" alt="روح" width={160} height={149} className="h-8 w-auto" />
        <Link href="/admin/orders" className="relative grid h-10 w-10 place-items-center rounded-xl hover:bg-sand" aria-label="الطلبات"><Icon name="receipt" />{newOrders > 0 && <span className="absolute left-1 top-1 h-2.5 w-2.5 rounded-full bg-gold" />}</Link>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-72 animate-drawerR">{side}</div>
        </div>
      )}
      <main className="px-4 py-6 sm:px-6 lg:mr-64 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}
