import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings, type SettingKey } from "@/lib/settings";
import { PageHero } from "@/components/store/Listing";
import { Icon } from "@/components/ui/Icon";
import { displayPhone } from "@/lib/format";

const PAGES: Record<string, { title: string; key?: SettingKey; description: string }> = {
  about: { title: "عن روح", key: "aboutPage", description: "قصة روح، متجر سعودي لسجادات الصلاة المطرزة والهدايا الإسلامية." },
  shipping: { title: "الشحن والتوصيل", key: "shippingPolicy", description: "مدة التوصيل ورسوم الشحن والتجهيز للقطع المطرزة بالاسم." },
  returns: { title: "الاستبدال والاسترجاع", key: "returnPolicy", description: "سياسة الاستبدال والاسترجاع في متجر روح." },
  privacy: { title: "سياسة الخصوصية", key: "privacyPolicy", description: "كيف نتعامل مع بياناتك في متجر روح." },
  terms: { title: "الشروط والأحكام", key: "termsPolicy", description: "شروط استخدام متجر روح." },
  contact: { title: "تواصلي معنا", description: "تواصلي مع روح عبر واتساب أو انستقرام." },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const p = PAGES[(await params).page];
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/p/${(await params).page}` } } : {};
}

export default async function StaticPage({ params }: { params: Promise<{ page: string }> }) {
  const slug = (await params).page;
  const p = PAGES[slug];
  if (!p) notFound();
  const s = await getSettings();
  return (
    <>
      <PageHero title={p.title} crumbs={[{ href: "/", label: "الرئيسية" }, { label: p.title }]} />
      <div className="container-x max-w-3xl py-12 sm:py-16">
        {p.key ? (
          <div className="whitespace-pre-line text-[16.5px] leading-9 text-ink-soft">{s[p.key]}</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" className="card flex items-center gap-4 p-6 transition hover:shadow-lift"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#f1faf4] text-[#1f9e55]"><Icon name="whatsapp" /></span><span><b className="block font-medium">واتساب</b><span dir="ltr" className="text-ink-soft">{displayPhone(s.whatsapp)}</span></span></a>}
            {s.instagram && <a href={s.instagram} target="_blank" rel="noopener" className="card flex items-center gap-4 p-6 transition hover:shadow-lift"><span className="grid h-12 w-12 place-items-center rounded-full bg-plum-50 text-plum-700"><Icon name="instagram" /></span><span><b className="block font-medium">انستقرام</b><span className="text-ink-soft">تابعي جديدنا</span></span></a>}
            {s.tiktok && <a href={s.tiktok} target="_blank" rel="noopener" className="card flex items-center gap-4 p-6 transition hover:shadow-lift"><span className="grid h-12 w-12 place-items-center rounded-full bg-plum-50 text-plum-700"><Icon name="tiktok" /></span><span><b className="block font-medium">تيك توك</b><span className="text-ink-soft">كيف نصنع قطعنا</span></span></a>}
            {s.email && <a href={`mailto:${s.email}`} className="card flex items-center gap-4 p-6 transition hover:shadow-lift"><span className="grid h-12 w-12 place-items-center rounded-full bg-plum-50 text-plum-700">@</span><span><b className="block font-medium">البريد</b><span dir="ltr" className="text-ink-soft">{s.email}</span></span></a>}
          </div>
        )}
      </div>
    </>
  );
}
