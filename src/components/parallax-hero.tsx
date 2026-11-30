"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import "@/app/parallax-hero.css";

type Props = { label: string; title: string; body: string; cta: string; cta2: string; scrollCue: string };

/**
 * Homepage header: a prayer-corner photograph that moves as the visitor scrolls
 * (slow zoom out and drift, text lifting away). Same effect on phones and desktop;
 * phones get a portrait photo. Visitors who ask for reduced motion see it still.
 */
export function ParallaxHero({ label, title, body, cta, cta2, scrollCue }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const stage = el.firstElementChild as HTMLElement;
      const top = parseFloat(getComputedStyle(stage).top) || 0; // sticks below the site header
      const run = Math.max(1, r.height - stage.offsetHeight);
      const p = Math.min(1, Math.max(0, (top - r.top) / run));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} className="ph" aria-label={label}>
      <div className="ph-stage">
        <picture className="ph-bg">
          <source media="(max-width: 767px), (orientation: portrait) and (max-width: 1024px)" srcSet="/media/hero-tall-800.webp 800w, /media/hero-tall.webp 1358w" sizes="100vw" />
          <img src="/media/hero-wide.webp" srcSet="/media/hero-wide-1280.webp 1280w, /media/hero-wide.webp 2048w" sizes="100vw" alt="" fetchPriority="high" decoding="async" />
        </picture>
        <div className="ph-wash" aria-hidden="true" />
        <div className="ph-copy">
          <div className="container-x">
            <div className="ph-text">
              <h1 className="font-display text-[2.3rem] leading-[1.3] text-plum-900 sm:text-5xl lg:text-[3.5rem]">{title}</h1>
              <p className="mt-5 max-w-md text-[1.05rem] leading-8 text-ink/80 md:text-lg md:leading-9">{body}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/c/name-embroidered-mats" className="btn btn-primary">
                  {cta}
                </Link>
                <Link href="/c/prayer-mats" className="btn btn-outline bg-paper/70 backdrop-blur">
                  {cta2}
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="ph-cue" aria-hidden="true">
          <span>{scrollCue}</span>
          <i />
        </div>
      </div>
    </section>
  );
}
