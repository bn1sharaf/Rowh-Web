"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "./CartContext";
import { SearchOverlay } from "./SearchOverlay";

type Cat = { name: string; slug: string };

export function Header({ settings, categories }: { settings: { announcement: string; storeName: string }; categories: Cat[] }) {
  const { count, setOpen, ready } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const nav = [
    { href: "/category/embroidered-prayer-mats", label: "مطرزة بالاسم" },
    { href: "/category/prayer-mats", label: "سجادات الصلاة" },
    { href: "/category/prayer-gifts", label: "هدايا الصلاة" },
    { href: "/category/incense-burners", label: "المباخر" },
    { href: "/category/gifts-decor", label: "التحف والهدايا" },
    { href: "/category/best-sellers", label: "الأكثر مبيعاً" },
  ];

  return (
    <>
      {settings.announcement && (
        <div className="bg-plum-900 text-center text-[12.5px] leading-5 text-plum-100 sm:text-[13px]">
          <p className="container-x py-2">{settings.announcement}</p>
        </div>
      )}
      <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? "bg-ivory/90 shadow-[0_1px_0_rgba(91,16,70,.08)] backdrop-blur-md" : "bg-ivory"}`}>
        <div className="container-x flex h-16 items-center justify-between gap-3 sm:h-[76px]">
          <div className="flex items-center gap-1 lg:hidden">
            <button onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-full text-plum-800 hover:bg-plum-50" aria-label="القائمة">
              <Icon name="menu" />
            </button>
            <button onClick={() => setSearch(true)} className="grid h-10 w-10 place-items-center rounded-full text-plum-800 hover:bg-plum-50" aria-label="البحث">
              <Icon name="search" />
            </button>
          </div>

          <Link href="/" className="flex shrink-0 items-center" aria-label={`${settings.storeName}، الصفحة الرئيسية`}>
            <Image src="/brand/mark-plum.png" alt={settings.storeName} width={160} height={149} priority className="h-10 w-auto sm:h-12" />
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="التصنيفات">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={`relative rounded-full px-3.5 py-2 text-[14.5px] transition-colors hover:text-plum-700 ${path === n.href ? "text-plum-700" : "text-ink-soft"}`}>
                {n.label}
                {path === n.href && <span className="absolute inset-x-4 -bottom-0.5 h-px bg-gold" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button onClick={() => setSearch(true)} className="hidden h-10 w-10 place-items-center rounded-full text-plum-800 hover:bg-plum-50 lg:grid" aria-label="البحث">
              <Icon name="search" />
            </button>
            <button onClick={() => setOpen(true)} className="relative grid h-10 w-10 place-items-center rounded-full text-plum-800 hover:bg-plum-50" aria-label={`السلة، ${count} منتجات`}>
              <Icon name="bag" />
              {ready && count > 0 && <span className="absolute -left-0.5 -top-0.5 grid h-[18px] min-w-[18px] animate-fade place-items-center rounded-full bg-gold px-1 text-[11px] font-semibold text-white">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="القائمة">
          <div className="absolute inset-0 animate-fade bg-plum-900/40 backdrop-blur-sm" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm animate-drawerR flex-col bg-ivory">
            <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
              <Image src="/brand/lockup-plum.png" alt="" width={360} height={333} className="h-12 w-auto" />
              <button onClick={() => setMenu(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-plum-50" aria-label="إغلاق">
                <Icon name="close" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              <Link href="/shop" className="flex items-center justify-between rounded-xl px-3 py-3.5 text-[17px] font-medium text-plum-800 hover:bg-plum-50">كل المنتجات <Icon name="chevron" className="h-4 w-4" /></Link>
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="flex items-center justify-between rounded-xl px-3 py-3.5 text-[17px] text-ink hover:bg-plum-50">
                  {n.label} <Icon name="chevron" className="h-4 w-4 text-ink-muted" />
                </Link>
              ))}
              <Link href="/category/new-arrivals" className="flex items-center justify-between rounded-xl px-3 py-3.5 text-[17px] text-ink hover:bg-plum-50">وصل حديثاً <Icon name="chevron" className="h-4 w-4 text-ink-muted" /></Link>
              {categories.filter((c) => !nav.some((n) => n.href.endsWith("/" + c.slug))).map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} className="flex items-center justify-between rounded-xl px-3 py-3.5 text-[17px] text-ink hover:bg-plum-50">
                  {c.name} <Icon name="chevron" className="h-4 w-4 text-ink-muted" />
                </Link>
              ))}
            </nav>
            <div className="border-t border-sand-200 px-5 py-4 text-sm text-ink-soft">
              <Link href="/p/about" className="block py-1.5">عن روح</Link>
              <Link href="/p/shipping" className="block py-1.5">الشحن والتوصيل</Link>
              <Link href="/p/contact" className="block py-1.5">تواصلي معنا</Link>
            </div>
          </div>
        </div>
      )}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </>
  );
}
