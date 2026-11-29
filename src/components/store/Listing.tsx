import Link from "next/link";
import { findProducts, type Filters, type Sort } from "@/lib/catalog";
import { ProductGrid } from "./ProductCard";
import { ListingControls } from "./ListingControls";
import { Icon } from "@/components/ui/Icon";

export type SP = Record<string, string | string[] | undefined>;
export function parseFilters(sp: SP): Filters {
  const g = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) as string | undefined;
  const n = (k: string) => (g(k) && Number.isFinite(Number(g(k))) ? Number(g(k)) : undefined);
  const sorts: Sort[] = ["featured", "newest", "price-asc", "price-desc", "best"];
  return { sort: sorts.includes(g("sort") as Sort) ? (g("sort") as Sort) : undefined, min: n("min"), max: n("max"), embroidery: g("emb") === "1", inStock: g("stock") === "1", q: g("q")?.slice(0, 60) };
}

export async function Listing({ base, filters, emptyTitle }: { base: Filters; filters: Filters; emptyTitle?: string }) {
  const products = await findProducts({ ...base, ...filters, q: base.q ?? filters.q });
  const active = !!(filters.min || filters.max || filters.embroidery || filters.inStock);
  return (
    <div className="container-x pb-20">
      <ListingControls count={products.length} />
      {products.length > 0 ? (
        <div className="mt-8"><ProductGrid products={products} priorityCount={4} /></div>
      ) : (
        <div className="mx-auto mt-16 flex max-w-md flex-col items-center text-center">
          <div className="arch grid h-32 w-24 place-items-center bg-sand"><Icon name="sparkle" className="h-8 w-8 text-plum-300" /></div>
          <p className="mt-6 font-display text-2xl text-plum-800">{active ? "لا توجد قطع تطابق هذا الاختيار" : emptyTitle || "نجهّز لهذا القسم قطعاً جديدة"}</p>
          <p className="mt-2 text-ink-soft">{active ? "جربي إزالة بعض الفلاتر لرؤية المزيد." : "تابعينا على انستقرام ليصلك خبرها أولاً، أو تصفحي السجادات المطرزة المتاحة الآن."}</p>
          <Link href={active ? "?" : "/category/embroidered-prayer-mats"} className="btn-primary mt-6">{active ? "إزالة الفلاتر" : "تصفحي السجادات المطرزة"}</Link>
        </div>
      )}
    </div>
  );
}

export function PageHero({ title, description, crumbs }: { title: string; description?: string; crumbs: { href?: string; label: string }[] }) {
  return (
    <section className="relative overflow-hidden bg-sand">
      <div className="pattern-bg pointer-events-none absolute inset-0 opacity-[.05]" />
      <div className="container-x relative py-10 sm:py-14">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 font-display text-[34px] leading-tight text-plum-800 sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-[16px] leading-8 text-ink-soft">{description}</p>}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="مسار التصفح" className="text-[13px] text-ink-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <Icon name="chevron" className="h-3.5 w-3.5 opacity-60" />}
            {c.href ? <Link href={c.href} className="hover:text-plum-700">{c.label}</Link> : <span aria-current="page" className="text-ink-soft">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
