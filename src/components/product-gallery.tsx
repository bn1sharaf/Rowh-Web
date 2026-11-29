"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconClose } from "./icons";
import { useLocale } from "./providers";

type Img = { url: string; alt: string };

export function ProductGallery({ images }: { images: Img[] }) {
  const { t, locale } = useLocale();
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const strip = useRef<HTMLDivElement>(null);

  const goTo = useCallback((i: number) => {
    setActive(i);
    const el = strip.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, []);

  // Keep the active index in sync while swiping on mobile
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { root: el, threshold: 0.6 },
    );
    Array.from(el.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      const fwd = locale === "ar" ? "ArrowLeft" : "ArrowRight";
      const back = locale === "ar" ? "ArrowRight" : "ArrowLeft";
      if (e.key === fwd) setActive((a) => (a + 1) % images.length);
      if (e.key === back) setActive((a) => (a - 1 + images.length) % images.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, images.length, locale]);

  if (!images.length) return <div className="aspect-[4/5] rounded-[2rem] bg-blush/60" />;
  const current = images[active];

  return (
    <div className="md:sticky md:top-28">
      {/* Mobile: swipeable strip */}
      <div ref={strip} className="no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto md:hidden" aria-label={t.product.zoom}>
        {images.map((img, i) => (
          <button key={img.url} data-i={i} type="button" className="relative aspect-[4/5] w-full shrink-0 snap-center" onClick={() => { setActive(i); setLightbox(true); }} aria-label={`${t.product.zoom}: ${t.product.image(i + 1, images.length)}`}>
            <Image src={img.url} alt={img.alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5 md:hidden" aria-hidden>
          {images.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-plum-800" : "w-1.5 bg-plum-800/25"}`} />
          ))}
        </div>
      )}

      {/* Desktop: main image with hover zoom */}
      <div className="hidden gap-4 md:flex">
        {images.length > 1 && (
          <ul className="flex w-20 shrink-0 flex-col gap-3">
            {images.map((img, i) => (
              <li key={img.url}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={t.product.image(i + 1, images.length)}
                  aria-current={i === active}
                  className={`relative block aspect-[4/5] w-full overflow-hidden rounded-xl border transition ${i === active ? "border-plum-800" : "border-transparent opacity-70 hover:opacity-100"}`}
                >
                  <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-[2rem] bg-blush/50"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setLightbox(true)}
          aria-label={t.product.zoom}
        >
          <Image
            key={current.url}
            src={current.url}
            alt={current.alt}
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 55vw"
            className="object-cover transition-transform duration-300 ease-out"
            style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
        </button>
      </div>

      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label={current.alt} className="fixed inset-0 z-[60] flex flex-col bg-plum-950/95">
          <div className="flex items-center justify-between p-3 text-paper">
            <span className="px-2 text-sm">{t.product.image(active + 1, images.length)}</span>
            <button type="button" autoFocus onClick={() => setLightbox(false)} className="grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label={t.nav.close}>
              <IconClose />
            </button>
          </div>
          <div className="relative flex-1" onClick={() => setLightbox(false)}>
            <Image src={current.url} alt={current.alt} fill sizes="100vw" className="object-contain" />
          </div>
          {images.length > 1 && (
            <div className="flex justify-center gap-2 p-4">
              {images.map((img, i) => (
                <button key={img.url} type="button" onClick={() => setActive(i)} className={`relative size-14 overflow-hidden rounded-lg border ${i === active ? "border-gold" : "border-transparent opacity-60"}`} aria-label={t.product.image(i + 1, images.length)}>
                  <Image src={img.url} alt="" fill sizes="56px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
