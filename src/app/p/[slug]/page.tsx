import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BuyBox } from "@/components/buy-box";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { getProduct, listProducts } from "@/lib/catalog";
import { getDictionary } from "@/lib/i18n/server";
import { jsonLd, siteUrl } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getDictionary();
  const p = await getProduct(slug, locale);
  if (!p) return {};
  return {
    title: { absolute: p.seoTitle },
    description: p.seoDesc,
    keywords: p.keywords || undefined,
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: {
      type: "website",
      title: p.seoTitle,
      description: p.seoDesc,
      images: p.images.slice(0, 1).map((i) => ({ url: i.url, alt: i.alt })),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const { locale, t } = await getDictionary();
  const product = await getProduct(slug, locale);
  if (!product) notFound();
  const settings = await getSettings();
  const mainCat = product.categories[0];
  const related = mainCat ? (await listProducts({ category: mainCat.slug, sort: "best" }, locale)).filter((p) => p.id !== product.id).slice(0, 4) : [];
  const preview = product.images.find((i) => i.url.includes("detail"))?.url ?? product.images[0]?.url ?? null;

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short || product.description,
    sku: product.sku,
    image: product.images.map((i) => `${siteUrl()}${i.url}`),
    brand: { "@type": "Brand", name: locale === "ar" ? "روح" : "Rowh" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl()}/p/${product.slug}`,
      priceCurrency: "SAR",
      price: (product.effectivePrice / 100).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <div className="container-x pt-6 md:pt-10">
      <Breadcrumbs
        items={[
          { name: t.common.home, href: "/" },
          ...(mainCat ? [{ name: mainCat.name, href: `/c/${mainCat.slug}` }] : []),
          { name: product.name, href: `/p/${product.slug}` },
        ]}
      />
      <div className="mt-6 grid gap-8 md:grid-cols-[1.1fr_1fr] md:gap-12 lg:gap-16">
        <ProductGallery images={product.images} />
        <div className="max-w-xl">
          <h1 className="font-display text-3xl leading-snug md:text-[2.4rem]">{product.name}</h1>
          {product.short && <p className="mt-4 text-lg leading-9 text-muted">{product.short}</p>}
          <div className="mt-6">
            <BuyBox product={product} previewImage={preview} />
          </div>

          <div className="mt-10 divide-y divide-line border-y border-line">
            <details open className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg text-plum-900">
                {t.product.description}
                <span aria-hidden className="text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-4 space-y-4 leading-8 text-ink/85">
                {product.description.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </details>
            {product.specs.length > 0 && (
              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg text-plum-900">
                  {t.product.specs}
                  <span aria-hidden className="text-gold transition-transform group-open:rotate-45">+</span>
                </summary>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-[0.95rem]">
                  {product.specs.map((s) => (
                    <div key={s.label} className="contents">
                      <dt className="text-muted">{s.label}</dt>
                      <dd>{s.value}</dd>
                    </div>
                  ))}
                  <dt className="text-muted">SKU</dt>
                  <dd dir="ltr" className="text-start">
                    {product.sku}
                  </dd>
                </dl>
              </details>
            )}
            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg text-plum-900">
                {t.product.delivery}
                <span aria-hidden className="text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-4 space-y-2 leading-8 text-ink/85">
                <p>{t.product.prep(product.prepDays)}</p>
                {product.embroidery && <p>{t.product.embroideryPrep(product.embroidery.prepDays)}</p>}
                <p>{locale === "ar" ? settings.deliveryInfoAr : settings.deliveryInfoEn}</p>
                <p>{t.cart.cod}</p>
              </div>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="rel-h" className="mt-24">
          <h2 id="rel-h" className="font-display text-2xl md:text-3xl">
            {t.product.related}
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </div>
  );
}
