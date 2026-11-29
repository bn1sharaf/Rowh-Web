"use client";

import Image from "next/image";
import type { PricedCart } from "@/lib/pricing";
import { formatPrice } from "@/lib/money";
import { useLocale } from "./providers";

export function Totals({ priced }: { priced: PricedCart }) {
  const { locale, t } = useLocale();
  const left = priced.freeShippingThreshold - priced.subtotal;
  return (
    <div className="space-y-3 text-[0.95rem]">
      <div className="flex justify-between">
        <span className="text-muted">{t.cart.subtotal}</span>
        <span>{formatPrice(priced.subtotal, locale)}</span>
      </div>
      {priced.discount > 0 && (
        <div className="flex justify-between text-sage">
          <span>
            {t.cart.discount}
            {priced.coupon && <span dir="ltr" className="ms-1 text-xs">({priced.coupon.code})</span>}
          </span>
          <span>− {formatPrice(priced.discount, locale)}</span>
        </div>
      )}
      <div className="flex justify-between">
        <span className="text-muted">{t.cart.shipping}</span>
        <span>{priced.shippingFee ? formatPrice(priced.shippingFee, locale) : t.cart.shippingFree}</span>
      </div>
      {priced.freeShippingThreshold > 0 && (
        <div>
          <div className="h-1 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-sage transition-all duration-500" style={{ width: `${Math.min(100, (priced.subtotal / priced.freeShippingThreshold) * 100)}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted">{left > 0 ? t.cart.freeShippingLeft(formatPrice(left, locale)) : t.cart.freeShippingReached}</p>
        </div>
      )}
      <div className="flex justify-between border-t border-line pt-4 font-display text-lg text-plum-900">
        <span>{t.cart.total}</span>
        <span>{formatPrice(priced.total, locale)}</span>
      </div>
    </div>
  );
}

export function CompactLines({ priced }: { priced: PricedCart }) {
  const { locale, t } = useLocale();
  return (
    <ul className="divide-y divide-line">
      {priced.lines.map((l) => (
        <li key={l.key} className="flex gap-4 py-4">
          <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-blush">
            {l.image && <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />}
            <span className="absolute -end-0 -top-0 grid size-6 place-items-center rounded-bl-lg bg-plum-800 text-xs text-paper rtl:rounded-bl-none rtl:rounded-br-lg">{l.quantity}</span>
          </div>
          <div className="min-w-0 flex-1 text-sm">
            <p className="leading-6">{l.name}</p>
            {l.variantName && <p className="text-muted">{l.variantName}</p>}
            {l.embroideryName && (
              <p className="mt-1 text-plum-700">
                {t.cart.embroidery}: <span className="font-medium">{l.embroideryName}</span>
              </p>
            )}
          </div>
          <span className="text-sm">{formatPrice(l.lineTotal, locale)}</span>
        </li>
      ))}
    </ul>
  );
}
