import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { findProducts } from "@/lib/catalog";
import { effectivePrice } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { Breadcrumbs } from "@/components/store/Listing";
import { ProductGrid } from "@/components/store/ProductCard";
import { Gallery } from "@/components/store/Gallery";
import { BuyBox } from "@/components/store/BuyBox";
import { Icon } from "@/components/ui/Icon";

type Props = { params: Promise<{ slug: string }> };

const load = (slug: string) =>
  db.product.findFirst({
    where: { slug, active: true },
    include: { images: { orderBy: { sortOrder: "asc" } }, variants: { where: { active: true }, orderBy: { sortOrder: "asc" } }, categories: { where: { visible: true }, orderBy: { sortOrder: "asc" } } },
  });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(decodeURIComponent((await params).slug));
  if (!p) return {};
  const title = p.seoTitle || p.name;
  const description = p.seoDescription || p.shortDescription || p.description.slice(0, 155);
  return {
    title,
    description,
    keywords: p.keywords || undefined,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", title, description, images: p.images.slice(0, 1).map((i) => ({ url: i.url, alt: i.alt || p.name })) },
  };
}

export default async function ProductPage({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const [p, s] = await Promise.all([load(slug), getSettings()]);
  if (!p) notFound();
  const cat = p.categories[0];
  const related = (await findProducts({ category: cat?.slug, limit: 5 })).filter((x) => x.id !== p.id).slice(0, 4);
  const specs: { label: string; value: string }[] = (() => {
    try { return JSON.parse(p.specs); } catch { return []; }
  })();
  const stock = p.variants.length ? p.variants.reduce((a, v) => a + Math.max(0, v.stock), 0) : p.stock;
  const price = effectivePrice(p);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.seoDescription || p.shortDescription || p.description,
    sku: p.sku || p.id,
    image: p.images.map((i) => (i.url.startsWith("http") ? i.url : SITE_URL + i.url)),
    brand: { "@type": "Brand", name: s.storeName },
    category: cat?.name,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${p.slug}`,
      priceCurrency: "SAR",
      price: price.toFixed(2),
      availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: s.storeName },
    },
  };
  const crumbs = [{ href: "/", label: "الرئيسية" }, ...(cat ? [{ href: `/category/${cat.slug}`, label: cat.name }] : []), { label: p.name }];
  const crumbLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: c.href ? SITE_URL + c.href : `${SITE_URL}/product/${p.slug}` })) };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
      <div className="container-x pt-6">
        <Breadcrumbs items={crumbs} />
      </div>
      <div className="container-x grid gap-10 pb-16 pt-6 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <Gallery images={p.images.map((i) => ({ url: i.url, alt: i.alt || p.name }))} name={p.name} />
        </div>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            {cat && <p className="eyebrow !tracking-[.2em] font-sans text-[12px] normal-case">{cat.name}</p>}
            <h1 className="mt-2 font-display text-[32px] leading-[1.3] text-plum-800 sm:text-[40px]">{p.name}</h1>
            {p.shortDescription && <p className="mt-3 text-[16px] leading-8 text-ink-soft">{p.shortDescription}</p>}
            <BuyBox
              product={{
                id: p.id, slug: p.slug, name: p.name, image: p.images[0]?.url ?? null, price: p.price, salePrice: p.salePrice, stock: p.stock,
                embroideryEnabled: p.embroideryEnabled, embroideryPrice: p.embroideryPrice, embroideryMaxLength: p.embroideryMaxLength, embroideryInstructions: p.embroideryInstructions, prepDays: p.prepDays,
                variants: p.variants.map((v) => ({ id: v.id, name: v.name, colorHex: v.colorHex, priceDelta: v.priceDelta, stock: v.stock })),
              }}
              whatsapp={s.whatsapp}
            />
            <div className="mt-8 grid grid-cols-3 gap-2 border-y border-sand-200 py-5 text-center text-[12.5px] text-ink-soft">
              <div><Icon name="cash" className="mx-auto mb-1.5 h-5 w-5 text-plum-700" />الدفع عند الاستلام</div>
              <div><Icon name="gift" className="mx-auto mb-1.5 h-5 w-5 text-plum-700" />تغليف هدية</div>
              <div><Icon name="truck" className="mx-auto mb-1.5 h-5 w-5 text-plum-700" />شحن لكل المدن</div>
            </div>
            <div className="mt-2 divide-y divide-sand-200">
              {p.description && (
                <details open className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg text-plum-800">الوصف <Icon name="chevronDown" className="h-4 w-4 transition group-open:rotate-180" /></summary>
                  <div className="mt-3 whitespace-pre-line text-[15px] leading-8 text-ink-soft">{p.description}</div>
                </details>
              )}
              {specs.length > 0 && (
                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg text-plum-800">المواصفات <Icon name="chevronDown" className="h-4 w-4 transition group-open:rotate-180" /></summary>
                  <dl className="mt-3 divide-y divide-sand-200/70 text-[14.5px]">
                    {specs.map((sp) => <div key={sp.label} className="flex justify-between gap-4 py-2.5"><dt className="text-ink-muted">{sp.label}</dt><dd className="text-ink">{sp.value}</dd></div>)}
                  </dl>
                </details>
              )}
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg text-plum-800">الشحن والاستبدال <Icon name="chevronDown" className="h-4 w-4 transition group-open:rotate-180" /></summary>
                <p className="mt-3 text-[15px] leading-8 text-ink-soft">{s.deliveryInfo}</p>
                <a href="/p/returns" className="mt-2 inline-block text-sm text-plum-700 underline underline-offset-4">سياسة الاستبدال والاسترجاع</a>
              </details>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="border-t border-sand-200 bg-white py-16">
          <div className="container-x">
            <h2 className="font-display text-3xl text-plum-800">قد يعجبك أيضاً</h2>
            <div className="mt-8"><ProductGrid products={related} /></div>
          </div>
        </section>
      )}
    </>
  );
}
