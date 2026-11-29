import type { Metadata } from "next";
import { Listing, parseFilters, type SearchParams } from "@/components/listing";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const { locale, t } = await getDictionary();
  const filters = parseFilters(await searchParams);
  const q = filters.q?.trim() ?? "";
  return (
    <div className="container-x pt-8 md:pt-12">
      <form action="/search" role="search" className="max-w-xl">
        <label htmlFor="q" className="sr-only">
          {t.nav.search}
        </label>
        <div className="flex gap-3">
          <input id="q" name="q" type="search" defaultValue={q} placeholder={t.nav.searchPlaceholder} className="field rounded-full" />
          <button className="btn btn-primary">{t.nav.search}</button>
        </div>
      </form>
      {q && <h1 className="mb-8 mt-10 font-display text-3xl md:text-4xl">{t.listing.searchTitle(q)}</h1>}
      <div className={q ? "" : "mt-10"}>
        <Listing filters={filters} locale={locale} defaultSort="featured" emptyText={t.listing.searchEmpty} />
      </div>
    </div>
  );
}
