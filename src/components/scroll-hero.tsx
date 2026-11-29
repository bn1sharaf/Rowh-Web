"use client";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import "@/app/hero-scrub.css";

type Props = {
  label: string;
  title: string;
  body: string;
  cta: string;
  cta2: string;
  beat2Title: string;
  beat2Body: string;
  beat3Title: string;
  scrollCue: string;
  videoBytes: number;
  /** The still hero shown on phones, portrait tablets and to reduced-motion visitors. */
  children: ReactNode;
};
type Engine = { destroy: () => void };

/**
 * Scroll-scrubbed hero: the camera walks toward the prayer niche as the visitor scrolls.
 * Phones, portrait tablets and reduced-motion visitors get the still hero instead
 * (the engine never downloads the video for them).
 */
export function ScrollHero({ label, title, body, cta, cta2, beat2Title, beat2Body, beat3Title, scrollCue, videoBytes, children }: Props) {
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
    <section id="hero" aria-label={label}>
      <div id="hero-stage">
        <div className="poster" aria-hidden="true" />
        <video id="hero-video" preload="none" muted playsInline aria-hidden="true" tabIndex={-1} />
        <div className="scrim" aria-hidden="true" />

        {/* beat 1: the promise (visible on load) */}
        <div className="band" data-from="0.00" data-to="0.30" data-entrance="settle">
          <h1 className="font-display text-5xl leading-[1.22] lg:text-[66px]">
            <span data-split="word" data-spread="0.3" className="block">
              {title}
            </span>
          </h1>
          <div className="cue" aria-hidden="true">
            <span>{scrollCue}</span>
            <i />
          </div>
        </div>

        {/* beat 2: the craft, rising with the camera's approach */}
        <div className="band" data-from="0.34" data-to="0.64" data-entrance="approach">
          <h2 data-split="word" data-spread="0.45" className="font-display text-4xl leading-[1.35] lg:text-[52px]">
            {beat2Title}
          </h2>
          <p className="sub mt-5 max-w-md text-[17px] leading-8 text-muted">{beat2Body}</p>
        </div>

        {/* beat 3: the settle, on the composed final frame */}
        <div className="band" data-from="0.68" data-to="1.00" data-entrance="settle">
          <h2 data-split="word" data-spread="0.4" className="font-display text-4xl leading-[1.35] lg:text-[54px]">
            {beat3Title}
          </h2>
          <p className="sub mt-5 max-w-md text-[17px] leading-8 text-muted">{body}</p>
          <p className="cta mt-8 flex flex-wrap gap-3">
            <Link href="/c/name-embroidered-mats" className="btn btn-primary">
              {cta}
            </Link>
            <Link href="/c/prayer-mats" className="btn btn-outline bg-paper/70 backdrop-blur">
              {cta2}
            </Link>
          </p>
        </div>

        <svg className="ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="126" style={{ strokeDashoffset: "var(--ld,126)" }} />
        </svg>

        <div className="static-hero">{children}</div>
      </div>
    </section>
  );
}
