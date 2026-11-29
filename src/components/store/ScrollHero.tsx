"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import "@/app/hero-scrub.css";

type Props = { eyebrow: string; title: string; subtitle: string; cta: string; ctaLink: string; videoBytes: number };
type Engine = { destroy: () => void };

/**
 * Scroll-scrubbed hero: the camera walks toward the prayer niche as the visitor scrolls.
 * Phones, portrait tablets and reduced-motion visitors get the designed still hero instead
 * (the engine never downloads the video for them).
 */
export function ScrollHero({ eyebrow, title, subtitle, cta, ctaLink, videoBytes }: Props) {
  const [l1, ...rest] = title.split("\n");
  const l2 = rest.join(" ");

  useEffect(() => {
    let engine: Engine | null = null;
    let alive = true;
    import("@/lib/hero-scrub.js").then(() => {
      const HS = (window as unknown as { HeroScrub?: { init: (o: object) => Engine } }).HeroScrub;
      if (!alive || !HS) return;
      engine = HS.init({ src: "/media/hero-scrub.mp4", poster: "/media/hero-poster.jpg", bytes: videoBytes, loadRampMs: 900 });
    });
    return () => {
      alive = false;
      engine?.destroy();
    };
  }, [videoBytes]);

  return (
    <section id="hero" aria-label="سجادة صلاة تحمل اسمها، هدية من روح">
      <div id="hero-stage">
        <div className="poster" aria-hidden="true" />
        <video id="hero-video" preload="none" muted playsInline aria-hidden="true" tabIndex={-1} />
        <div className="scrim" aria-hidden="true" />

        {/* beat 1: the promise (visible on load) */}
        <div className="band" data-from="0.00" data-to="0.30" data-entrance="settle">
          <p className="eyebrow sub !text-gold-dark">{eyebrow}</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.22] lg:text-[66px]">
            <span data-split="word" data-spread="0.3" className="block whitespace-nowrap">{l1}</span>
            {l2 && <span data-split="word" data-spread="0.3" className="block whitespace-nowrap text-plum-600">{l2}</span>}
          </h1>
          <div className="cue" aria-hidden="true"><span>مرري للأسفل</span><i /></div>
        </div>

        {/* beat 2: the craft, rising with the camera's approach */}
        <div className="band" data-from="0.34" data-to="0.64" data-entrance="approach">
          <h2 data-split="word" data-spread="0.45" className="font-display text-4xl leading-[1.35] lg:text-[52px]">نطرّز الاسم بخيطٍ يبقى، ونغلّفها بأيدينا</h2>
          <p className="sub mt-5 max-w-md text-[17px] leading-8 text-ink-soft">قماش مخملي ناعم، وتطريز متقن، وبطاقة من روح في كل طلب.</p>
        </div>

        {/* beat 3: the settle, on the composed final frame */}
        <div className="band" data-from="0.68" data-to="1.00" data-entrance="settle">
          <h2 data-split="word" data-spread="0.4" className="font-display text-4xl leading-[1.35] lg:text-[54px]">ركنُ صلاتها يبدأ من هنا</h2>
          <p className="sub mt-5 max-w-md text-[17px] leading-8 text-ink-soft">{subtitle}</p>
          <p className="cta mt-8 flex flex-wrap gap-3">
            <Link href={ctaLink || "/shop"} className="btn-primary px-8 py-3.5 text-base">{cta}</Link>
            <Link href="/shop" className="btn-outline bg-white/70 px-7 py-3.5 text-base backdrop-blur">كل المنتجات</Link>
          </p>
        </div>

        <svg className="ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="126" style={{ strokeDashoffset: "var(--ld,126)" }} />
        </svg>

        {/* the designed still hero for phones, portrait tablets and reduced motion */}
        <div className="static-hero relative isolate min-h-[100svh] items-end">
          <picture>
            <source media="(max-width: 767px)" srcSet="/media/hero-mobile.webp" />
            <img src="/media/hero-1200.webp" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-left" />
          </picture>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#f6ede3] via-[#f6ede3]/75 to-transparent" />
          <div className="container-x pb-14 pt-56">
            <p className="eyebrow">{eyebrow}</p>
            <p className="mt-4 font-display text-[40px] leading-[1.25] text-plum-800 sm:text-5xl" role="heading" aria-level={2}>
              {l1}
              {l2 && <span className="block text-plum-600/90">{l2}</span>}
            </p>
            <p className="mt-5 max-w-md text-[16.5px] leading-8 text-ink-soft">{subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={ctaLink || "/shop"} className="btn-primary px-8 py-3.5 text-base">{cta}</Link>
              <Link href="/shop" className="btn-outline bg-white/60 px-7 py-3.5 text-base backdrop-blur">كل المنتجات</Link>
            </div>
            <div className="pointer-events-none mt-10 hidden w-[180px] sm:block">
              <div className="relative aspect-[3/4] overflow-hidden arch ring-[6px] ring-white">
                <Image src="/media/mat-ivory-2.webp" alt="سجادة صلاة عاجية مطرزة بغصن وردي" fill sizes="180px" className="object-cover" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
