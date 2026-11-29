import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { prisma } from "@/lib/db";
import { getDictionary } from "@/lib/i18n/server";
import { getSettings } from "@/lib/settings";

/**
 * Policy pages. Text comes from the Setting table (policy_<slug>_ar / _en),
 * which the admin dashboard will edit. Until then a short default is shown.
 */
const PAGES = {
  shipping: { key: "shipping" as const },
  returns: { key: "returns" as const },
  privacy: { key: "privacy" as const },
  terms: { key: "terms" as const },
};
type Slug = keyof typeof PAGES;

const defaults: Record<Slug, { ar: string; en: string }> = {
  shipping: {
    ar: "نشحن إلى جميع مدن المملكة العربية السعودية. يُجهّز الطلب خلال يومين إلى خمسة أيام عمل، وتحتاج الطلبات المطرّزة بالاسم أياماً إضافية. نتواصل معكِ عبر واتساب لتأكيد الطلب والعنوان قبل الشحن، والدفع عند الاستلام.",
    en: "We deliver across Saudi Arabia. Orders are prepared in two to five working days, and name-embroidered orders need a few extra days. We confirm your order and address on WhatsApp before shipping, and you pay on delivery.",
  },
  returns: {
    ar: "يسعدنا استبدال المنتج إن وصلكِ بعيب في الصنع، بشرط التواصل معنا خلال ثلاثة أيام من الاستلام. المنتجات المطرّزة بالاسم مصنوعة خصيصاً لكِ، لذلك لا يمكن استرجاعها إلا في حال وجود عيب.",
    en: "We’re happy to replace a product that arrives with a manufacturing fault if you contact us within three days of delivery. Name-embroidered products are made just for you, so they can only be returned if faulty.",
  },
  terms: {
    ar: "باستخدامك متجر روح وإتمامك الطلب فأنتِ توافقين على هذه الشروط. الأسعار بالريال السعودي وتشمل ما يُذكر في صفحة المنتج. الدفع عند الاستلام. نؤكد كل طلب مع العميلة عبر واتساب أو اتصال قبل التجهيز، ويحق لنا إلغاء الطلب إذا تعذّر التواصل. المنتجات المطرّزة بالاسم تُصنع خصيصاً ولا تُسترجع إلا في حال وجود عيب.",
    en: "By using Rowh and placing an order you agree to these terms. Prices are in Saudi riyals as shown on each product. Payment is cash on delivery. We confirm every order with you on WhatsApp or by phone before preparing it, and may cancel an order if we can’t reach you. Name-embroidered products are made to order and can only be returned if faulty.",
  },
  privacy: {
    ar: "نستخدم بياناتك (الاسم، الجوال، العنوان) لتجهيز طلبك وتوصيله والتواصل معكِ بخصوصه فقط، ولا نشاركها مع أي جهة سوى شركة الشحن.",
    en: "We use your details (name, mobile, address) only to prepare, deliver and contact you about your order, and share them with no one except the delivery company.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { t } = await getDictionary();
  if (!(slug in PAGES)) return {};
  const title = { shipping: t.footer.shipping, returns: t.footer.returns, privacy: t.footer.privacy, terms: t.footer.terms }[slug as Slug];
  return { title, alternates: { canonical: `/info/${slug}` } };
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in PAGES)) notFound();
  const s = slug as Slug;
  const { locale, t } = await getDictionary();
  const row = await prisma.setting.findUnique({ where: { key: `policy_${s}_${locale}` } });
  const settings = await getSettings();
  const title = { shipping: t.footer.shipping, returns: t.footer.returns, privacy: t.footer.privacy, terms: t.footer.terms }[s];
  const body = row?.value || defaults[s][locale];
  return (
    <div className="container-x max-w-3xl pt-8 md:pt-12">
      <Breadcrumbs items={[{ name: t.common.home, href: "/" }, { name: title, href: `/info/${s}` }]} />
      <h1 className="mt-6 font-display text-4xl">{title}</h1>
      <div className="mt-8 space-y-5 text-lg leading-9 text-ink/85">
        {body.split(/\n{2,}/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {s === "shipping" && <p>{locale === "ar" ? settings.deliveryInfoAr : settings.deliveryInfoEn}</p>}
      </div>
    </div>
  );
}
