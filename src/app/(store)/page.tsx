import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { findProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/store/ProductCard";
import { Icon } from "@/components/ui/Icon";
import { Newsletter } from "@/components/store/Newsletter";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

export default async function Home() {
  const [s, categories, best, fresh, banners, testimonials] = await Promise.all([
    getSettings(),
    db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { active: true } } } } } }),
    findProducts({ sort: "best", limit: 8 }),
    findProducts({ collection: "new-arrivals", sort: "newest", limit: 4 }),
    db.banner.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.testimonial.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
  ]);
  const promos = banners.filter((b) => b.placement === "PROMO");
  const [l1, ...lRest] = s.heroTitle.split("\n");

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: s.storeName,
    alternateName: s.storeNameEn,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/og-logo.webp`,
    image: `${SITE_URL}/og-image.jpg`,
    description: s.seoDescription,
    telephone: s.phone ? `+${s.phone}` : undefined,
    address: { "@type": "PostalAddress", addressCountry: "SA" },
    paymentAccepted: "Cash on delivery",
    currenciesAccepted: "SAR",
    sameAs: [s.instagram, s.tiktok, s.snapchat, s.x].filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-sand">
        <picture>
          <source media="(max-width: 767px)" srcSet="/media/hero-mobile.webp" />
          <source media="(max-width: 1400px)" srcSet="/media/hero-1200.webp" />
          <img src="/media/hero-2400.webp" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-left md:object-center" fetchPriority="high" />
        </picture>
        {/* legibility: scrim from the text side */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#f6ede3] via-[#f6ede3]/70 to-transparent md:bg-gradient-to-l md:from-[#f7efe5] md:via-[#f7efe5]/80 md:to-transparent" />
        <div className="container-x flex min-h-[calc(100svh-104px)] items-end pb-14 pt-56 md:min-h-[640px] md:items-center md:py-24 lg:min-h-[720px]">
          <div className="max-w-xl animate-rise">
            <p className="eyebrow">{s.heroEyebrow}</p>
            <h1 className="mt-4 font-display text-[40px] leading-[1.25] text-plum-800 sm:text-5xl sm:leading-[1.2] lg:text-[64px]">
              {l1}
              {lRest.length > 0 && <span className="block text-plum-600/90">{lRest.join(" ")}</span>}
            </h1>
            <p className="mt-5 max-w-md text-[16.5px] leading-8 text-ink-soft">{s.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={s.heroCtaLink || "/shop"} className="btn-primary px-8 py-3.5 text-base">{s.heroCta}</Link>
              <Link href="/shop" className="btn-outline bg-white/60 px-7 py-3.5 text-base backdrop-blur">كل المنتجات</Link>
            </div>
          </div>
          <div className="pointer-events-none absolute bottom-12 left-[8%] z-10 hidden w-[210px] animate-rise lg:block xl:left-[11%]" style={{ animationDelay: ".25s" }}>
            <div className="relative aspect-[3/4] overflow-hidden arch shadow-[0_30px_60px_-20px_rgba(54,8,41,.45)] ring-[6px] ring-white">
              <Image src="/media/mat-ivory-2.webp" alt="سجادة صلاة عاجية مطرزة بغصن وردي" fill sizes="230px" className="object-cover" priority />
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-sand-200 bg-white">
        <div className="container-x grid grid-cols-2 gap-y-5 py-6 md:grid-cols-4">
          {[
            ["needle", "تطريز الاسم بعناية", "على السجادات المتاحة للتخصيص"],
            ["gift", "تغليف جاهز للإهداء", "مع بطاقة من روح"],
            ["cash", "الدفع عند الاستلام", "بدون بطاقات ولا تحويلات"],
            ["truck", "شحن لكل المدن", "نؤكد طلبك عبر واتساب"],
          ].map(([icon, t, d]) => (
            <div key={t} className="flex items-center gap-3 px-2">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-plum-50 text-plum-700"><Icon name={icon} /></span>
              <div><p className="text-[14.5px] font-medium text-ink">{t}</p><p className="text-[12.5px] text-ink-muted">{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHead eyebrow="Collections" title="تسوقي حسب المناسبة والذوق" />
          <div className="no-scrollbar -mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {categories.slice(0, 5).map((c, i) => (
              <Link key={c.id} href={`/category/${c.slug}`} className="group w-[42%] shrink-0 snap-start sm:w-auto" data-reveal style={{ ["--d" as string]: `${i * 70}ms` }}>
                <div className="relative aspect-[3/4] overflow-hidden arch bg-sand">
                  {c.image && <Image src={c.image} alt={c.name} fill sizes="(min-width:1024px) 20vw, 42vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-plum-900/55 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-4 text-center text-white">
                    <p className="font-display text-lg">{c.name}</p>
                    <p className="text-[12px] text-white/80">{c._count.products > 0 ? `${c._count.products} قطعة` : "قريباً"}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PERSONALISATION STORY */}
      <section className="relative overflow-hidden bg-sand py-16 sm:py-24">
        <div className="pattern-bg pointer-events-none absolute inset-0 opacity-[.05]" />
        <div className="container-x relative grid items-center gap-12 lg:grid-cols-2">
          <div data-reveal className="relative mx-auto w-full max-w-md lg:order-2">
            <div className="relative aspect-[4/5] overflow-hidden arch shadow-lift">
              <Image src="/media/craft.webp" alt="تطريز غصن وردي على قماش عاجي في طارة خشبية" fill sizes="(min-width:1024px) 448px, 90vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 right-4 rounded-2xl bg-white px-5 py-4 shadow-lift sm:-right-8">
              <p className="text-xs text-ink-muted">معاينة التطريز</p>
              <p className="font-display text-2xl text-plum-700">نورة</p>
            </div>
          </div>
          <div data-reveal style={{ ["--d" as string]: "120ms" }}>
            <p className="eyebrow">Personalised</p>
            <h2 className="mt-3 font-display text-3xl leading-[1.35] text-plum-800 sm:text-[42px]">اسمها، بخيطٍ يبقى</h2>
            <p className="mt-5 max-w-lg text-[16.5px] leading-8 text-ink-soft">
              السجادة المطرزة بالاسم ليست قطعة تُشترى ثم تُنسى. هي المكان الذي تقف عليه كل يوم، وفي كل مرة تراه تتذكر من فكّر فيها. لذلك نعاملها كهدية من اللحظة الأولى.
            </p>
            <ol className="mt-8 space-y-5">
              {[
                ["اختاري السجادة", "لونها ونقشتها، من التصاميم المتاحة للتطريز."],
                ["اكتبي الاسم", "وشاهدي معاينته على السجادة قبل الإضافة للسلة."],
                ["نطرّز ونغلّف ونرسل", "خلال أيام التجهيز الموضحة في صفحة المنتج، ونؤكد معك عبر واتساب."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/50 font-latin text-lg text-gold">{i + 1}</span>
                  <div><p className="font-medium text-ink">{t}</p><p className="text-[14.5px] leading-7 text-ink-soft">{d}</p></div>
                </li>
              ))}
            </ol>
            <Link href="/category/embroidered-prayer-mats" className="btn-primary mt-9">صممي سجادتها الآن</Link>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      {best.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <SectionHead eyebrow="Best sellers" title="الأكثر طلباً" link={{ href: "/category/best-sellers", label: "عرض الكل" }} />
            <div className="mt-10"><ProductGrid products={best} /></div>
          </div>
        </section>
      )}

      {/* PROMO BANNERS (admin managed) */}
      {promos.length > 0 && (
        <section className="pb-16 sm:pb-24">
          <div className={`container-x grid gap-6 ${promos.length > 1 ? "md:grid-cols-2" : ""}`}>
            {promos.slice(0, 2).map((b) => (
              <Link key={b.id} href={b.link} className="group relative flex min-h-[280px] items-end overflow-hidden rounded-[28px] bg-plum-800 p-8 text-white" data-reveal>
                {b.image && <Image src={b.image} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />}
                <div className="absolute inset-0 bg-gradient-to-t from-plum-900/85 via-plum-900/30 to-transparent" />
                <div className="relative">
                  <h3 className="font-display text-3xl">{b.title}</h3>
                  {b.subtitle && <p className="mt-2 max-w-sm text-white/85">{b.subtitle}</p>}
                  <span className="mt-5 inline-flex items-center gap-2 border-b border-gold-light pb-1 text-sm text-gold-light">{b.ctaLabel} <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:-translate-x-1" /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* GIFT INSPIRATION */}
      <section className="bg-white py-16 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
              <Image src="/media/gift.webp" alt="صندوق هدية مغلف بورق عاجي وشريط بنفسجي" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="lg:col-span-7 lg:pr-10" data-reveal style={{ ["--d" as string]: "120ms" }}>
            <p className="eyebrow">Gift ideas</p>
            <h2 className="mt-3 font-display text-3xl leading-[1.35] text-plum-800 sm:text-[42px]">هدية لكل مناسبة تستحق أن تُذكر</h2>
            <p className="mt-5 max-w-xl text-[16.5px] leading-8 text-ink-soft">حين تحتارين ماذا تهدين أمك أو صديقتك أو عروساً تبدأ حياتها، اختاري شيئاً تستخدمه كل يوم ويذكّرها بك. هذه أفكار تبدأين منها:</p>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ["رمضان والعيد", "سجادة بالاسم مع مبخرة"],
                ["هدية الأم", "سجادة مخمل مطرزة"],
                ["العروس", "طقم صلاة بلون ناعم"],
                ["التخرج", "سجادة باسمها وتاريخ اليوم"],
                ["المولودة الجديدة", "سجادة صغيرة لأمها"],
                ["العمرة والحج", "هدايا الصلاة"],
              ].map(([t, d]) => (
                <Link key={t} href="/category/prayer-gifts" className="group rounded-2xl border border-sand-200 p-4 transition hover:border-plum-200 hover:bg-plum-50/60">
                  <p className="font-display text-[17px] text-plum-800">{t}</p>
                  <p className="mt-1 text-[13px] text-ink-muted">{d}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      {fresh.length > 0 && fresh.some((f) => !best.slice(0, 4).some((b) => b.id === f.id)) && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <SectionHead eyebrow="New in" title="وصل حديثاً" link={{ href: "/category/new-arrivals", label: "عرض الكل" }} />
            <div className="mt-10"><ProductGrid products={fresh} /></div>
          </div>
        </section>
      )}

      {/* WHY ROWH */}
      <section className="relative isolate overflow-hidden bg-plum-900 py-16 text-white sm:py-24">
        <Image src="/media/smoke.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-plum-900 via-plum-900/80 to-plum-900/40" />
        <div className="container-x">
          <div className="max-w-xl" data-reveal>
            <p className="eyebrow text-gold-light">Why Rowh</p>
            <h2 className="mt-3 font-display text-3xl leading-[1.35] sm:text-[42px]">لماذا تختارين روح؟</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["sparkle", "قماش ناعم يليق بالصلاة", "مخمل كثيف وحشوة مريحة للركبتين، تشعرين بالفرق من أول سجدة."],
              ["needle", "تطريز متقن", "الاسم والنقش بخيوط متينة لا تبهت مع الغسيل، بخط واضح وأنيق."],
              ["gift", "جاهزة للإهداء", "تصلك مغلفة مع بطاقة من روح، فلا تحتاجين لتغليفها من جديد."],
              ["shield", "تطمئنين قبل أن تدفعي", "تدفعين عند الاستلام، ونؤكد معك تفاصيل الطلب والاسم عبر واتساب."],
            ].map(([icon, t, d], i) => (
              <div key={t} className="rounded-3xl border border-white/10 bg-white/[.04] p-6 backdrop-blur-sm" data-reveal style={{ ["--d" as string]: `${i * 80}ms` }}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gold/15 text-gold-light"><Icon name={icon} /></span>
                <h3 className="mt-5 font-display text-xl">{t}</h3>
                <p className="mt-2 text-[14.5px] leading-7 text-white/75">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (only real reviews entered from the dashboard) */}
      {testimonials.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <SectionHead eyebrow="Kind words" title="ماذا قالت عميلاتنا" />
            <div className="no-scrollbar -mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
              {testimonials.map((t) => (
                <figure key={t.id} className="card w-[85%] shrink-0 snap-start p-7 sm:w-auto" data-reveal>
                  <div className="flex gap-0.5 text-gold" aria-label={`${t.rating} من 5`}>{Array.from({ length: 5 }).map((_, i) => <Icon key={i} name="star" className={`h-4 w-4 ${i < t.rating ? "fill-current" : "opacity-30"}`} />)}</div>
                  <blockquote className="mt-4 text-[15.5px] leading-8 text-ink">«{t.body}»</blockquote>
                  <figcaption className="mt-5 text-sm text-ink-muted">{t.name}{t.city && ` · ${t.city}`}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* BRAND NOTE */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[32px] bg-sand px-6 py-14 text-center sm:px-14" data-reveal>
            <div className="pattern-bg pointer-events-none absolute inset-0 opacity-[.06]" />
            <Image src="/brand/mark-plum.png" alt="" width={160} height={149} className="relative mx-auto h-12 w-auto opacity-90" />
            <h2 className="relative mt-6 font-display text-3xl text-plum-800">{s.storyTitle}</h2>
            <p className="relative mx-auto mt-5 max-w-xl text-[17px] leading-9 text-ink-soft">{s.storyBody}</p>
            <p className="relative mt-6 font-latin text-lg italic text-gold">Handmade with Love</p>
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="pb-16 sm:pb-24">
        <div className="container-x">
          <SectionHead eyebrow="@rwhalrwh0" title="روح على انستقرام" link={s.instagram ? { href: s.instagram, label: "تابعينا", external: true } : undefined} />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {["/media/mat-ivory-2.webp", "/media/mat-rose-1.webp", "/media/mat-ivory-card.webp", "/media/mat-ivory-1.webp"].map((src, i) => (
              <a key={src} href={s.instagram || "#"} target="_blank" rel="noopener" className="group relative aspect-square overflow-hidden rounded-2xl bg-sand" data-reveal style={{ ["--d" as string]: `${i * 70}ms` }} aria-label="صورة من حساب روح على انستقرام">
                <Image src={src} alt="" fill sizes="(min-width:640px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 grid place-items-center bg-plum-900/0 text-white opacity-0 transition group-hover:bg-plum-900/30 group-hover:opacity-100"><Icon name="instagram" className="h-7 w-7" /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="border-t border-sand-200 bg-white py-14">
        <div className="container-x flex flex-col items-center text-center">
          <h2 className="font-display text-2xl text-plum-800 sm:text-3xl">كوني أول من يعرف</h2>
          <p className="mt-3 max-w-md text-ink-soft">نرسل لك التصاميم الجديدة وعروض رمضان والعيد قبل الجميع.</p>
          <div className="w-full max-w-md"><Newsletter /></div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ eyebrow, title, link }: { eyebrow: string; title: string; link?: { href: string; label: string; external?: boolean } }) {
  return (
    <div className="flex items-end justify-between gap-4" data-reveal>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 font-display text-3xl text-plum-800 sm:text-[38px]">{title}</h2>
      </div>
      {link && (
        <Link href={link.href} target={link.external ? "_blank" : undefined} className="group hidden shrink-0 items-center gap-2 border-b border-plum-700/30 pb-1 text-sm text-plum-700 hover:border-plum-700 sm:inline-flex">
          {link.label} <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </Link>
      )}
    </div>
  );
}
