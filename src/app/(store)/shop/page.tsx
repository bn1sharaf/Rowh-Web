import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Listing, parseFilters, type SearchParams } from "@/components/listing";
import { getDictionary } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.listing.all, alternates: { canonical: "/shop" } };
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const { locale, t } = await getDictionary();
  const filters = parseFilters(await searchParams);
  return (
    <div className="container-x pt-8 md:pt-12">
      <Breadcrumbs items={[{ name: t.common.home, href: "/" }, { name: t.listing.all, href: "/shop" }]} />
      <h1 className="mb-10 mt-6 font-display text-4xl md:text-5xl">{t.listing.all}</h1>
      <Listing filters={{ ...filters, q: undefined }} locale={locale} defaultSort="featured" />
    </div>
  );
}
