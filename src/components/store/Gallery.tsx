"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

type Img = { url: string; alt: string };

export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lightbox) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") setI((v) => (v + 1) % images.length);
      if (e.key === "ArrowRight") setI((v) => (v - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => (window.removeEventListener("keydown", k), void (document.body.style.overflow = ""));
  }, [lightbox, images.length]);

  if (!images.length) return <div className="grid aspect-[4/5] place-items-center arch bg-sand text-plum-200"><Icon name="image" className="h-12 w-12" /></div>;

  // mobile: swipeable strip with scroll-snap
  const onScroll = () => {
    const el = strip.current;
    if (!el) return;
    const idx = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
    if (idx !== i) setI(idx);
  };

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {images.length > 1 && (
        <div className="no-scrollbar hidden gap-3 lg:flex lg:w-20 lg:flex-col">
          {images.map((im, k) => (
            <button key={im.url} onClick={() => setI(k)} className={`relative aspect-[3/4] w-20 overflow-hidden rounded-xl transition ${k === i ? "ring-2 ring-plum-700 ring-offset-2 ring-offset-ivory" : "opacity-70 hover:opacity-100"}`} aria-label={`صورة ${k + 1}`} aria-current={k === i}>
              <Image src={im.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative flex-1">
        {/* desktop: hover zoom */}
        <div
          className="relative hidden aspect-[4/5] cursor-zoom-in overflow-hidden rounded-[28px] bg-sand lg:block"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setLightbox(true)}
        >
          {images.map((im, k) => (
            <Image key={im.url} src={im.url} alt={im.alt} fill priority={k === 0} sizes="(min-width:1024px) 55vw, 100vw" className={`object-cover transition-opacity duration-500 ${k === i ? "opacity-100" : "opacity-0"}`} style={k === i && zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
          ))}
          <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/85 px-3 py-1.5 text-xs text-ink-soft backdrop-blur">مرري للتكبير · اضغطي للعرض الكامل</span>
        </div>
        {/* mobile: swipe */}
        <div ref={strip} onScroll={onScroll} className="no-scrollbar flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto rounded-[24px] bg-sand lg:hidden">
          {images.map((im, k) => (
            <button key={im.url} onClick={() => (setI(k), setLightbox(true))} className="relative h-full w-full shrink-0 snap-center" aria-label={`عرض الصورة ${k + 1} بالحجم الكامل`}>
              <Image src={im.url} alt={im.alt} fill priority={k === 0} sizes="100vw" className="object-cover" />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex justify-center gap-1.5 lg:hidden">
            {images.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-plum-700" : "w-1.5 bg-plum-200"}`} />)}
          </div>
        )}
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[60] flex animate-fade flex-col bg-plum-900/95" role="dialog" aria-modal="true" aria-label={`صور ${name}`}>
          <div className="flex items-center justify-between p-4 text-white">
            <span className="text-sm text-white/70">{i + 1} / {images.length}</span>
            <button onClick={() => setLightbox(false)} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="إغلاق"><Icon name="close" /></button>
          </div>
          <div className="relative flex-1">
            <Image src={images[i].url} alt={images[i].alt} fill sizes="100vw" className="object-contain" />
            {images.length > 1 && (
              <>
                <button onClick={() => setI((i - 1 + images.length) % images.length)} className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="السابقة"><Icon name="arrowR" /></button>
                <button onClick={() => setI((i + 1) % images.length)} className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="التالية"><Icon name="arrow" /></button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
