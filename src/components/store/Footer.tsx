import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { displayPhone } from "@/lib/format";
import type { Settings } from "@/lib/settings";
import { Newsletter } from "./Newsletter";

export function Footer({ settings: s, categories }: { settings: Settings; categories: { name: string; slug: string }[] }) {
  return (
    <footer className="relative overflow-hidden bg-plum-900 text-plum-100">
      <div className="pattern-bg pointer-events-none absolute inset-0 opacity-[.06] invert" />
      <div className="container-x relative grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Image src="/brand/lockup-white.png" alt={s.storeName} width={360} height={333} className="h-20 w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-7 text-plum-100/80">{s.tagline}. نطرّز الاسم ونغلف كل قطعة بيدنا لتصل جاهزة للإهداء.</p>
          <div className="mt-5 flex gap-2">
            {s.instagram && <a href={s.instagram} target="_blank" rel="noopener" aria-label="انستقرام" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold-light"><Icon name="instagram" /></a>}
            {s.tiktok && <a href={s.tiktok} target="_blank" rel="noopener" aria-label="تيك توك" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold-light"><Icon name="tiktok" /></a>}
            {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" aria-label="واتساب" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold-light"><Icon name="whatsapp" /></a>}
          </div>
        </div>
        <div className="md:col-span-2">
          <h3 className="font-display text-lg text-white">تسوقي</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-plum-100/80">
            <li><Link href="/shop" className="hover:text-white">كل المنتجات</Link></li>
            {categories.slice(0, 6).map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h3 className="font-display text-lg text-white">مساعدة</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-plum-100/80">
            <li><Link href="/p/about" className="hover:text-white">عن روح</Link></li>
            <li><Link href="/p/shipping" className="hover:text-white">الشحن والتوصيل</Link></li>
            <li><Link href="/p/returns" className="hover:text-white">الاستبدال والاسترجاع</Link></li>
            <li><Link href="/p/privacy" className="hover:text-white">سياسة الخصوصية</Link></li>
            <li><Link href="/p/terms" className="hover:text-white">الشروط والأحكام</Link></li>
            <li><Link href="/p/contact" className="hover:text-white">تواصلي معنا</Link></li>
          </ul>
        </div>
        <div className="md:col-span-4">
          <h3 className="font-display text-lg text-white">رسائل روح</h3>
          <p className="mt-4 text-sm leading-7 text-plum-100/80">تصاميم جديدة وعروض المواسم، مرة أو مرتين في الشهر فقط.</p>
          <Newsletter dark />
          {s.whatsapp && <p className="mt-6 flex items-center gap-2 text-sm text-plum-100/80"><Icon name="phone" className="h-4 w-4" /> <span dir="ltr">{displayPhone(s.whatsapp)}</span></p>}
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-plum-100/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {s.storeName}. جميع الحقوق محفوظة.</p>
          <p className="flex items-center gap-2"><Icon name="cash" className="h-4 w-4" /> الدفع عند الاستلام · شحن لجميع مدن المملكة</p>
        </div>
      </div>
    </footer>
  );
}
