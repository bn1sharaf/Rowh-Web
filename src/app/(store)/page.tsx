import Image from "next/image";
import Link from "next/link";
import { IconCash, IconGift, IconHand, IconInstagram, IconNeedle } from "@/components/icons";
import { NamePreviewTeaser } from "@/components/name-preview";
import { Newsletter } from "@/components/newsletter";
import { Price } from "@/components/price";
import { ProductCard } from "@/components/product-card";
import { ScrollHero } from "@/components/scroll-hero";
import { getCategories, listProducts } from "@/lib/catalog";
import { pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/server";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export default async function HomePage() {
  const { locale, t } = await getDictionary();
  const [categories, best, fresh, settings, banners, reviews] = await Promise.all([
    getCategories(),
    listProducts({ sort: "best" }, locale),
    listProducts({ category: "new-arrivals" }, locale),
    getSettings(),
    prisma.banner.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, take: 2 }),
    prisma.testimonial.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
  ]);
  const bestShown = best.slice(0, 4);
  const newFeature = fresh[0];
  const whyIcons = [IconHand, IconNeedle, IconGift, IconCash];
  const heroTitle = (locale === "ar" ? settings.heroTitleAr : settings.heroTitleEn) || t.home.heroTitle;
  const heroBody = (locale === "ar" ? settings.heroBodyAr : settings.heroBodyEn) || t.home.heroBody;

  return (
    <>
      {/* Hero: scroll-scrubbed film on desktop, the still hero on phones and for reduced motion */}
      <ScrollHero
        label={t.home.heroLabel}
        title={heroTitle}
        body={heroBody}
        cta={t.home.heroCta}
        cta2={t.home.heroCta2}
        beat2Title={t.home.heroBeat2Title}
        beat2Body={t.home.heroBeat2Body}
        beat3Title={t.home.heroBeat3Title}
        scrollCue={t.home.heroScrollCue}
        videoBytes={3608720}
      >
        <div className="overflow-hidden bg-linen">
          <div className="container-x grid items-center gap-10 pb-16 pt-8 md:grid-cols-[1.05fr_1fr] md:gap-16 md:pb-24 md:pt-14">
            <div className="max-w-xl">
              <h1 className="rise font-display text-[2.4rem] leading-[1.25] text-plum-900 sm:text-5xl lg:text-[3.6rem]">{heroTitle}</h1>
              <p className="rise rise-2 mt-6 max-w-md text-lg leading-9 text-muted">{heroBody}</p>
              <div className="rise rise-3 mt-9 flex flex-wrap gap-3">
                <Link href="/c/name-embroidered-mats" className="btn btn-primary">
                  {t.home.heroCta}
                </Link>
                <Link href="/c/prayer-mats" className="btn btn-outline">
                  {t.home.heroCta2}
                </Link>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[26rem] md:max-w-none md:ps-6">
              <div className="arch-outline">
                <div className="arch arch-reveal relative aspect-[4/5] bg-blush">
                  <Image
                    src="/products/sunbula-1.webp"
                    alt={locale === "ar" ? "سجادة صلاة سنبلة العاجية مطرزة بغصن سنابل وردي مع غلاف المصحف" : "Sunbula ivory prayer mat with blush wheat embroidery and Quran cover"}
                    fill
                    priority
                    sizes="(min-width: 768px) 45vw, 90vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="rise rise-3 absolute -bottom-5 start-0 rounded-2xl bg-paper px-5 py-3 shadow-[0_20px_40px_-24px_rgba(61,12,49,0.55)] md:-start-2">
                <p className="text-xs text-muted">{t.product.embroideryTitle}</p>
                <p className="thread text-2xl text-[#b0707d]">{t.home.personalSample}</p>
              </div>
            </div>
          </div>
        </div>
      </ScrollHero>

      {/* Categories */}
      <section aria-labelledby="cat-h" className="container-x py-10 md:py-16">
        <h2 id="cat-h" className="font-display text-2xl md:text-3xl">
          {t.home.categoriesTitle}
        </h2>
        <ul className="no-scrollbar -mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-5 md:gap-6 md:overflow-visible md:px-0">
          {categories.map((c) => (
            <li key={c.id} className="w-[38vw] shrink-0 snap-start sm:w-48 md:w-auto">
              <Link href={`/c/${c.slug}`} className="group block text-center">
                <div className="arch relative aspect-[3/4] bg-blush/70">
                  {c.image ? (
                    <Image src={c.image} alt="" fill sizes="(min-width: 768px) 18vw, 40vw" className="object-cover transition duration-700 ease-[var(--ease-soft)] group-hover:scale-105" />
                  ) : (
                    <div className="girih absolute inset-0" />
                  )}
                </div>
                <p className="mt-3 text-[0.95rem] text-plum-900 group-hover:text-plum-700">{pick(c, "name", locale)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Best sellers */}
      {bestShown.length > 0 && (
        <section aria-labelledby="best-h" className="container-x py-10 md:py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 id="best-h" className="font-display text-2xl md:text-3xl">
              {t.home.bestTitle}
            </h2>
            <Link href="/c/best-sellers" className="link-quiet text-sm">
              {t.home.bestLink}
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 lg:grid-cols-4">
            {bestShown.map((p, i) => (
              <ProductCard key={p.id} product={p} locale={locale} priority={i < 2} />
            ))}
            {bestShown.length < 4 && (
              <Link
                href="/c/prayer-gifts"
                className={`girih col-span-2 hidden flex-col justify-end rounded-[2rem] bg-blush/60 p-8 lg:flex ${bestShown.length === 1 ? "lg:col-span-3" : ""}`}
              >
                <p className="thread text-4xl leading-tight text-plum-800">{locale === "ar" ? "من روح… إليك" : "From Rowh, to you"}</p>
                <p className="mt-4 max-w-sm text-muted">{t.home.giftsBody}</p>
                <span className="link-quiet mt-6 self-start">{t.home.giftsTitle}</span>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Personalisation story */}
      <section aria-label={t.home.personalTitle} className="mt-10 bg-plum-900">
        <div className="container-x py-20 md:py-28">
          <NamePreviewTeaser />
        </div>
      </section>

      {/* Gift sets */}
      <section aria-labelledby="gift-h" className="container-x grid items-center gap-10 py-20 md:grid-cols-2 md:gap-16 md:py-28">
        <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
          <Image src="/products/sunbula-3.webp" alt={locale === "ar" ? "بطاقة روح المكتوبة مع طقم الصلاة" : "The Rowh card with a prayer set"} fill sizes="(min-width: 768px) 45vw, 92vw" className="object-cover" />
        </div>
        <div className="max-w-md">
          <h2 id="gift-h" className="font-display text-3xl md:text-4xl">
            {t.home.giftsTitle}
          </h2>
          <p className="mt-5 text-lg leading-9 text-muted">{t.home.giftsBody}</p>
          <Link href="/c/prayer-gifts" className="btn btn-outline mt-8">
            {t.nav.gifts}
          </Link>
        </div>
      </section>

      {/* Promotional banners (managed from the dashboard) */}
      {banners.length > 0 && (
        <section aria-label={locale === "ar" ? "عروض" : "Offers"} className={`container-x grid gap-4 pb-16 ${banners.length > 1 ? "md:grid-cols-2" : ""}`}>
          {banners.map((b) => (
            <Link key={b.id} href={b.link || "/shop"} className="group relative flex min-h-64 items-end overflow-hidden rounded-[2rem] bg-plum-900 p-8 text-paper">
              {b.image && <Image src={b.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover opacity-60 transition duration-700 group-hover:scale-105" />}
              <div className="absolute inset-0 bg-gradient-to-t from-plum-950/80 to-transparent" />
              <div className="relative max-w-md">
                <h2 className="font-display text-2xl text-paper md:text-3xl">{pick(b, "title", locale)}</h2>
                {pick(b, "subtitle", locale) && <p className="mt-2 text-plum-100/90">{pick(b, "subtitle", locale)}</p>}
                <span className="btn btn-light mt-5 min-h-10 text-sm">{pick(b, "cta", locale)}</span>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* New arrival feature */}
      {newFeature && (
        <section aria-labelledby="new-h" className="bg-blush/45">
          <div className="container-x grid items-center gap-10 py-16 md:grid-cols-[1fr_1.2fr] md:py-20">
            <div className="order-2 md:order-1">
              <h2 id="new-h" className="text-sm font-normal text-sage">
                {t.home.newTitle}
              </h2>
              <p className="mt-3 font-display text-3xl text-plum-900">{newFeature.name}</p>
              <p className="mt-4 max-w-md leading-8 text-muted">{newFeature.short}</p>
              <Price price={newFeature.price} salePrice={newFeature.salePrice} locale={locale} className="mt-5 text-xl text-plum-800" />
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`/p/${newFeature.slug}`} className="btn btn-primary">
                  {locale === "ar" ? "شاهدي التفاصيل" : "See the details"}
                </Link>
                <Link href="/c/new-arrivals" className="btn btn-outline">
                  {t.nav.new}
                </Link>
              </div>
            </div>
            <div className="order-1 grid grid-cols-[1.4fr_1fr] gap-4 md:order-2">
              {newFeature.images.slice(1, 3).map((img, i) => (
                <div key={img.url} className={`relative overflow-hidden ${i === 0 ? "arch aspect-[3/4]" : "mt-auto aspect-square rounded-[1.5rem]"}`}>
                  <Image src={img.url} alt={img.alt} fill sizes="(min-width: 768px) 30vw, 50vw" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Rowh */}
      <section aria-labelledby="why-h" className="container-x py-20 md:py-28">
        <h2 id="why-h" className="font-display text-2xl md:text-3xl">
          {t.home.whyTitle}
        </h2>
        <ul className="mt-10 grid gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line rtl:lg:divide-x-reverse">
          {t.home.why.map((w, i) => {
            const Icon = whyIcons[i];
            return (
              <li key={w.title} className="lg:px-8 lg:first:ps-0">
                <Icon className="text-gold" width={28} height={28} />
                <h3 className="mt-4 font-display text-lg">{w.title}</h3>
                <p className="mt-2 max-w-xs text-[0.95rem] leading-8 text-muted">{w.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Brand words, taken from the real card included with every order */}
      <section className="girih bg-paper">
        <figure className="container-x mx-auto max-w-3xl py-20 text-center md:py-28">
          <blockquote className="thread text-[1.9rem] leading-[1.7] text-plum-800 md:text-[2.6rem]">{t.home.quote}</blockquote>
          <figcaption className="mt-6 text-sm text-muted">{t.home.quoteSource}</figcaption>
        </figure>
      </section>

      {/* Customer reviews: only real ones, entered by the owner in the dashboard */}
      {reviews.length > 0 && (
        <section aria-labelledby="rev-h" className="container-x pt-20 md:pt-28">
          <h2 id="rev-h" className="font-display text-2xl md:text-3xl">
            {t.home.reviewsTitle}
          </h2>
          <ul className="no-scrollbar -mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
            {reviews.map((r) => (
              <li key={r.id} className="w-[80vw] shrink-0 snap-start rounded-[1.75rem] bg-paper p-6 sm:w-80 md:w-auto">
                <p className="text-gold" aria-label={`${r.rating}/5`}>
                  {"★".repeat(r.rating)}
                  <span className="text-line">{"★".repeat(5 - r.rating)}</span>
                </p>
                <blockquote className="mt-3 leading-8 text-ink/85">{r.body}</blockquote>
                <p className="mt-4 text-sm text-muted">
                  {r.name}
                  {r.city && <span>، {r.city}</span>}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Gift inspiration */}
      <section aria-labelledby="insp-h" className="container-x py-20 md:py-28">
        <h2 id="insp-h" className="font-display text-2xl md:text-3xl">
          {t.home.inspirationTitle}
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.inspiration.map((o, i) => (
            <li key={o.title}>
              <Link
                href={i === 1 ? "/c/prayer-gifts" : "/c/name-embroidered-mats"}
                className="group flex h-full flex-col rounded-[1.75rem] border border-line bg-paper p-6 transition-colors hover:border-plum-500/40"
              >
                <h3 className="font-display text-xl">{o.title}</h3>
                <p className="mt-3 flex-1 leading-8 text-muted">{o.body}</p>
                <span className="mt-5 text-sm text-plum-700 underline decoration-plum-700/30 underline-offset-4 group-hover:decoration-plum-700">
                  {i === 1 ? t.nav.gifts : t.nav.named}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Instagram */}
      {settings.instagram && (
        <section aria-labelledby="ig-h" className="container-x">
          <a
            href={`https://instagram.com/${settings.instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid items-center gap-8 overflow-hidden rounded-[2rem] bg-plum-100/60 p-6 md:grid-cols-[1fr_1.3fr] md:p-10"
          >
            <div>
              <IconInstagram className="text-plum-700" width={30} height={30} />
              <h2 id="ig-h" className="mt-4 font-display text-2xl md:text-3xl">
                {t.home.instaTitle}
              </h2>
              <p className="mt-3 max-w-sm leading-8 text-muted">{t.home.instaBody}</p>
              <p className="mt-5 inline-flex items-center gap-2 text-plum-800">
                <span dir="ltr">@{settings.instagram}</span>
                <span className="text-sm underline decoration-plum-700/30 underline-offset-4 group-hover:decoration-plum-700">{t.home.instaCta}</span>
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {["/products/warda-1.webp", "/products/sunbula-detail.webp", "/products/warda-detail.webp"].map((src) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-2xl">
                  <Image src={src} alt="" fill sizes="(min-width: 768px) 15vw, 30vw" className="object-cover transition duration-700 group-hover:scale-105" />
                </div>
              ))}
            </div>
          </a>
        </section>
      )}

      {/* Newsletter */}
      <section aria-labelledby="nl-h" className="container-x pt-20 md:pt-28">
        <div className="max-w-xl">
          <h2 id="nl-h" className="font-display text-2xl md:text-3xl">
            {t.home.newsTitle}
          </h2>
          <p className="mt-3 text-muted">{t.home.newsBody}</p>
          <Newsletter />
        </div>
      </section>
    </>
  );
}
