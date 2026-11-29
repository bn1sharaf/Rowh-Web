import Link from "next/link";
import { Suspense } from "react";
import { listProducts, sortKeys, type ListingFilters, type SortKey } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n/config";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { FilterBar } from "./filter-bar";
import { ProductCard } from "./product-card";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function parseFilters(sp: Record<string, string | string[] | undefined>): Omit<ListingFilters, "category"> {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
  const sort = one("sort");
  return {
    sort: sortKeys.includes(sort as SortKey) ? (sort as SortKey) : undefined,
    embroidery: one("embroidery") === "1",
    inStock: one("instock") === "1",
    sale: one("sale") === "1",
    q: one("q")?.slice(0, 80),
  };
}

export async function Listing({ filters, locale, defaultSort, emptyText }: { filters: ListingFilters; locale: Locale; defaultSort: SortKey; emptyText?: string }) {
  const t = dictionaries[locale];
  const products = await listProducts(filters, locale);
  const filtered = !!(filters.embroidery || filters.inStock || filters.sale);
  return (
    <>
      <Suspense>
        <FilterBar count={products.length} defaultSort={defaultSort} />
      </Suspense>
      {products.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} locale={locale} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="girih mt-10 rounded-[2rem] bg-paper px-6 py-16 text-center">
          <p className="font-display text-2xl text-plum-900">{filtered ? t.listing.emptyFiltered : t.listing.emptyTitle}</p>
          {!filtered && <p className="mx-auto mt-3 max-w-md text-muted">{emptyText ?? t.listing.emptyBody}</p>}
          <Link href="/c/prayer-mats" className="btn btn-primary mt-8">
            {t.listing.emptyCta}
          </Link>
        </div>
      )}
    </>
  );
}
