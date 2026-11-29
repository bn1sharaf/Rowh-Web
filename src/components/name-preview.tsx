"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "./providers";

/** Home-page teaser: type a name, see it stitched on a real Rowh mat. */
export function NamePreviewTeaser() {
  const { t } = useLocale();
  const [name, setName] = useState("");
  const shown = name.trim() || t.home.personalSample;
  return (
    <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
      <div className="order-2 md:order-1">
        <h2 className="font-display text-3xl leading-snug text-paper md:text-[2.6rem]">{t.home.personalTitle}</h2>
        <p className="mt-5 max-w-md text-plum-100/85 md:text-lg md:leading-9">{t.home.personalBody}</p>
        <label className="mt-8 block max-w-sm">
          <span className="mb-2 block text-sm text-gold-soft">{t.home.personalInput}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 18))}
            placeholder={t.home.personalSample}
            className="h-13 w-full rounded-full border border-plum-100/25 bg-plum-950/40 px-5 text-lg text-paper placeholder:text-plum-100/40 focus:border-gold focus:outline-none"
          />
        </label>
        <Link href="/c/name-embroidered-mats" className="btn btn-light mt-6">
          {t.home.personalCta}
        </Link>
      </div>
      <div className="order-1 mx-auto w-full max-w-sm md:order-2">
        <div className="arch-outline">
          <div className="arch relative aspect-[3/4]">
            <Image src="/products/sunbula-2.webp" alt="" fill sizes="(min-width: 768px) 384px, 90vw" className="object-cover" />
            <div className="absolute inset-x-0 bottom-[22%] flex justify-center px-6">
              <span className="thread max-w-full truncate text-center text-4xl text-[#b0707d] md:text-5xl" aria-live="polite">
                {shown}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
