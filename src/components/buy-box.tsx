"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { ProductView } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { EMBROIDERY_PATTERN } from "@/lib/validation";
import { IconMinus, IconNeedle, IconPlus } from "./icons";
import { Price } from "./price";
import { useCart, useLocale, useToast } from "./providers";

export function BuyBox({ product, previewImage }: { product: ProductView; previewImage: string | null }) {
  const { locale, t } = useLocale();
  const cart = useCart();
  const toast = useToast();
  const router = useRouter();
  const ids = useId();

  const [variantId, setVariantId] = useState<string | null>(product.variants.find((v) => v.stock > 0)?.id ?? product.variants[0]?.id ?? null);
  const [qty, setQty] = useState(1);
  const [embroider, setEmbroider] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const stock = variant ? variant.stock : product.stock;
  const soldOut = stock <= 0;
  const emb = product.embroidery;
  const unit = product.effectivePrice + (variant?.priceDelta ?? 0) + (embroider && emb ? emb.price : 0);
  const prepDays = embroider && emb ? emb.prepDays : product.prepDays;

  const validate = (): string | null => {
    if (!embroider || !emb) return null;
    const n = name.trim();
    if (!n) return t.product.embroideryRequired;
    if ([...n].length > emb.maxLength) return t.product.embroideryTooLong(emb.maxLength);
    if (!EMBROIDERY_PATTERN.test(n)) return t.product.embroideryInvalid;
    return null;
  };

  const add = (then: "stay" | "checkout") => {
    const err = validate();
    setError(err);
    if (err) {
      document.getElementById(`${ids}-name`)?.focus();
      return;
    }
    cart.add({ productId: product.id, variantId, quantity: qty, embroideryName: embroider ? name.trim() : null });
    if (then === "checkout") router.push("/checkout");
    else toast({ message: t.product.added, action: { label: t.product.viewCart, href: "/cart" } });
  };

  return (
    <div>
      <Price price={product.price + (variant?.priceDelta ?? 0)} salePrice={product.salePrice != null ? product.salePrice + (variant?.priceDelta ?? 0) : null} locale={locale} className="text-2xl text-plum-800" />
      <p className={`mt-2 text-sm ${soldOut ? "text-[#b4424f]" : stock <= 5 ? "text-plum-700" : "text-sage"}`}>
        {soldOut ? t.product.outOfStock : stock <= 5 ? t.product.lowStock(stock) : t.product.inStock}
      </p>

      {product.variants.length > 0 && (
        <fieldset className="mt-8">
          <legend className="mb-3 text-sm text-muted">
            {product.variants.some((v) => v.colorHex) ? t.product.color : t.product.option}: <span className="text-ink">{variant?.name}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label key={v.id} className={`relative cursor-pointer ${v.stock <= 0 ? "opacity-40" : ""}`}>
                <input type="radio" name={`${ids}-variant`} className="peer sr-only" checked={v.id === variantId} onChange={() => setVariantId(v.id)} disabled={v.stock <= 0} />
                {v.colorHex ? (
                  <span className="block size-10 rounded-full border-2 border-paper ring-1 ring-line peer-checked:ring-2 peer-checked:ring-plum-800 peer-focus-visible:outline-2 peer-focus-visible:outline-gold" style={{ background: v.colorHex }} title={v.name}>
                    <span className="sr-only">{v.name}</span>
                  </span>
                ) : (
                  <span className="block min-h-10 rounded-full border border-line bg-paper px-4 py-2 text-sm peer-checked:border-plum-800 peer-checked:bg-plum-800 peer-checked:text-paper">{v.name}</span>
                )}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {emb && (
        <section className="mt-8 rounded-[1.75rem] border border-line bg-paper p-5" aria-labelledby={`${ids}-emb`}>
          <div className="flex items-center justify-between gap-4">
            <h2 id={`${ids}-emb`} className="flex items-center gap-2 font-display text-lg">
              <IconNeedle className="text-gold" />
              {t.product.embroideryTitle}
            </h2>
            <span className="text-sm text-sage">{emb.price ? `+ ${formatPrice(emb.price, locale)}` : t.product.embroideryFree}</span>
          </div>
          <label className="mt-4 flex cursor-pointer items-center justify-between gap-4">
            <span>{t.product.embroideryToggle}</span>
            <input
              type="checkbox"
              role="switch"
              checked={embroider}
              onChange={(e) => {
                setEmbroider(e.target.checked);
                setError(null);
              }}
              className="peer sr-only"
            />
            <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors after:absolute after:start-1 after:top-1 after:size-5 after:rounded-full after:bg-paper after:shadow after:transition-transform peer-checked:bg-plum-800 peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold rtl:peer-checked:after:-translate-x-5" />
          </label>

          {embroider && (
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor={`${ids}-name`} className="mb-2 block text-sm text-muted">
                  {t.product.embroideryLabel}
                </label>
                <input
                  id={`${ids}-name`}
                  value={name}
                  maxLength={emb.maxLength + 4}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.home.personalSample}
                  className="field text-lg"
                  aria-invalid={!!error}
                  aria-describedby={`${ids}-hint ${ids}-err`}
                  autoComplete="off"
                />
                <div className="mt-1.5 flex justify-between gap-4 text-xs text-muted">
                  <span id={`${ids}-hint`}>{t.product.embroideryHint(emb.maxLength)}</span>
                  <span dir="ltr" className={[...name.trim()].length > emb.maxLength ? "text-[#b4424f]" : ""}>
                    {[...name.trim()].length}/{emb.maxLength}
                  </span>
                </div>
                <p id={`${ids}-err`} role="alert" className="mt-1 min-h-5 text-sm text-[#b4424f]">
                  {error}
                </p>
              </div>

              <figure>
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-blush">
                  {previewImage && <Image src={previewImage} alt="" fill sizes="400px" className="object-cover opacity-90" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-paper/80 via-paper/20 to-transparent" />
                  <p className="thread absolute inset-x-4 bottom-4 truncate text-center text-4xl text-[#a3606e]" aria-live="polite">
                    {name.trim() || t.home.personalSample}
                  </p>
                </div>
                <figcaption className="mt-2 text-xs text-muted">{t.product.embroideryPreview}</figcaption>
              </figure>

              {name.trim() && !validate() && <p className="rounded-xl bg-plum-100/60 px-4 py-3 text-sm text-plum-900">{t.product.embroideryReview(name.trim())}</p>}
              <p className="text-sm leading-7 text-muted">
                {emb.note} {t.product.embroideryPrep(emb.prepDays)}
              </p>
            </div>
          )}
        </section>
      )}

      <div className="mt-8 flex flex-wrap items-end gap-3">
        <div>
          <span id={`${ids}-qty`} className="mb-2 block text-sm text-muted">
            {t.product.quantity}
          </span>
          <div className="flex h-12 items-center rounded-full border border-line bg-paper" role="group" aria-labelledby={`${ids}-qty`}>
            <button type="button" className="grid size-12 place-items-center rounded-full text-plum-800 disabled:opacity-30" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label={t.cart.decrease}>
              <IconMinus width={18} height={18} />
            </button>
            <output className="w-8 text-center tabular-nums" aria-live="polite">
              {qty}
            </output>
            <button type="button" className="grid size-12 place-items-center rounded-full text-plum-800 disabled:opacity-30" onClick={() => setQty((q) => Math.min(Math.max(1, Math.min(stock, 20)), q + 1))} disabled={qty >= Math.min(stock, 20)} aria-label={t.cart.increase}>
              <IconPlus width={18} height={18} />
            </button>
          </div>
        </div>
        <button type="button" className="btn btn-primary min-w-0 flex-1" onClick={() => add("stay")} disabled={soldOut}>
          {t.product.addToCart}
          {!soldOut && <span className="opacity-70">· {formatPrice(unit * qty, locale)}</span>}
        </button>
      </div>
      <button type="button" className="btn btn-outline mt-3 w-full" onClick={() => add("checkout")} disabled={soldOut}>
        {t.product.buyNow}
      </button>
      <p className="mt-4 text-sm text-muted">{t.product.prep(prepDays)}</p>
    </div>
  );
}
