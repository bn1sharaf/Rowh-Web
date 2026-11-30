import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Listing, parseFilters, type SearchParams } from "@/components/listing";
import { getCategory, isVirtual, virtualCollections } from "@/lib/catalog";
import { pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/server";

type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };

async function resolve(slug: string, locale: "ar" | "en") {
  if (isVirtual(slug)) {
    const v = virtualCollections[slug];
    return { name: locale === "ar" ? v.nameAr : v.nameEn, description: locale === "ar" ? v.descAr : v.descEn, seoTitle: null, seoDesc: null };
  }
  const c = await getCategory(slug);
  if (!c) return null;
  return { name: pick(c, "name", locale), description: pick(c, "description", locale), seoTitle: pick(c, "seoTitle", locale) || null, seoDesc: pick(c, "seoDesc", locale) || null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getDictionary();
  const c = await resolve(slug, locale);
  if (!c) return {};
  return {
    title: c.seoTitle ?? c.name,
    description: c.seoDesc ?? c.description,
    alternates: { canonical: `/c/${slug}` },
    openGraph: { title: c.seoTitle ?? c.name, description: c.seoDesc ?? c.description },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { locale, t } = await getDictionary();
  const c = await resolve(slug, locale);
  if (!c) notFound();
  const filters = parseFilters(await searchParams);
  const defaultSort = slug === "best-sellers" ? "best" : slug === "new-arrivals" ? "newest" : "featured";
  return (
    <div className="container-x pb-8 pt-8 md:pt-12">
      <Breadcrumbs items={[{ name: t.common.home, href: "/" }, { name: t.nav.shop, href: "/shop" }, { name: c.name, href: `/c/${slug}` }]} />
      <header className="mb-10 mt-6 max-w-2xl">
        <h1 className="font-display text-4xl md:text-5xl">{c.name}</h1>
        {c.description && <p className="mt-4 text-lg leading-9 text-muted">{c.description}</p>}
      </header>
      <Listing filters={{ ...filters, q: undefined, category: slug }} locale={locale} defaultSort={defaultSort} emptyText={c.description} />
    </div>
  );
}
