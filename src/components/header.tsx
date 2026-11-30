"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { setLocaleAction } from "@/app/actions";
import { IconBag, IconClose, IconMenu, IconSearch } from "./icons";
import { useCart, useLocale } from "./providers";

export function Header({ logo }: { logo: string | null }) {
  const { locale, t } = useLocale();
  const { count, ready } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const searchRef = useRef<HTMLInputElement>(null);

  const nav = [
    { href: "/c/prayer-mats", label: t.nav.mats },
    { href: "/c/name-embroidered-mats", label: t.nav.named },
    { href: "/c/prayer-gifts", label: t.nav.gifts },
    { href: "/c/incense-burners", label: t.nav.burners },
    { href: "/c/gifts-decor", label: t.nav.decor },
    { href: "/c/best-sellers", label: t.nav.best },
  ];

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const switchLang = () =>
    startTransition(async () => {
      await setLocaleAction(locale === "ar" ? "en" : "ar");
      router.refresh();
    });

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-linen/90 backdrop-blur-md">
      <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-20 lg:grid-cols-[auto_1fr_auto] lg:gap-10">
        <div className="flex items-center gap-1 lg:hidden">
          <button type="button" className="-ms-2 grid size-11 place-items-center rounded-full text-plum-800" onClick={() => setMenuOpen(true)} aria-label={t.nav.menu} aria-expanded={menuOpen}>
            <IconMenu />
          </button>
        </div>

        <Link href="/" className="justify-self-center lg:justify-self-start" aria-label={locale === "ar" ? "روح، الصفحة الرئيسية" : "Rowh home"}>
          <Image src={logo ?? "/brand/logo-plum.png"} alt={locale === "ar" ? "روح" : "Rowh"} width={1120} height={1012} priority className="h-11 w-auto md:h-14" />
        </Link>

        <nav aria-label={t.nav.menu} className="hidden lg:block">
          <ul className="flex items-center justify-center gap-7 text-[0.95rem]">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`relative py-2 transition-colors hover:text-plum-700 ${pathname === n.href ? "text-plum-800 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-gold" : "text-ink/80"}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-1">
          <button type="button" onClick={switchLang} disabled={pending} className="hidden h-11 rounded-full px-3 text-sm text-plum-800 hover:bg-plum-100 sm:block" lang={locale === "ar" ? "en" : "ar"}>
            {t.nav.switchLang}
          </button>
          <button type="button" className="grid size-11 place-items-center rounded-full text-plum-800 hover:bg-plum-100" onClick={() => setSearchOpen((v) => !v)} aria-label={t.nav.search} aria-expanded={searchOpen}>
            <IconSearch />
          </button>
          <Link href="/cart" className="relative grid size-11 place-items-center rounded-full text-plum-800 hover:bg-plum-100" aria-label={`${t.nav.cart} (${count})`}>
            <IconBag />
            {ready && count > 0 && (
              <span className="absolute end-1 top-1 grid min-w-5 place-items-center rounded-full bg-plum-800 px-1 text-[0.7rem] leading-5 text-paper">{count}</span>
            )}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line/80 bg-linen">
          <form action="/search" className="container-x flex items-center gap-3 py-3" role="search">
            <IconSearch className="shrink-0 text-muted" />
            <input ref={searchRef} name="q" type="search" placeholder={t.nav.searchPlaceholder} aria-label={t.nav.search} className="h-11 w-full bg-transparent text-lg outline-none placeholder:text-muted/70" />
            <button className="btn btn-primary min-h-10 px-5 text-sm">{t.nav.search}</button>
          </form>
        </div>
      )}

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`} aria-hidden={!menuOpen}>
        <div className={`absolute inset-0 bg-plum-950/40 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setMenuOpen(false)} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
          className={`absolute inset-y-0 start-0 flex w-[min(22rem,88vw)] flex-col bg-linen shadow-2xl transition-transform duration-300 ease-[var(--ease-soft)] ${menuOpen ? "translate-x-0" : locale === "ar" ? "translate-x-full" : "-translate-x-full"}`}
        >
          <div className="flex h-16 items-center justify-between px-4">
            <Image src="/brand/logo-plum.png" alt="" width={1120} height={1012} className="h-10 w-auto" />
            <button type="button" className="grid size-11 place-items-center rounded-full text-plum-800" onClick={() => setMenuOpen(false)} aria-label={t.nav.close} tabIndex={menuOpen ? 0 : -1}>
              <IconClose />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 pb-6">
            <ul className="divide-y divide-line">
              {[{ href: "/", label: t.nav.home }, ...nav, { href: "/c/new-arrivals", label: t.nav.new }, { href: "/shop", label: t.nav.shop }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="flex min-h-14 items-center font-display text-lg text-plum-900" tabIndex={menuOpen ? 0 : -1}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" onClick={switchLang} className="btn btn-outline mt-6 w-full" tabIndex={menuOpen ? 0 : -1} lang={locale === "ar" ? "en" : "ar"}>
              {t.nav.switchLang}
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
