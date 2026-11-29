"use client";

import Image from "next/image";
import Link from "next/link";
import { IconMinus, IconPlus } from "@/components/icons";
import { Totals } from "@/components/order-summary";
import { useLocale } from "@/components/providers";
import { usePricedCart } from "@/components/use-priced-cart";
import { formatPrice } from "@/lib/money";

export function CartView() {
  const { locale, t } = useLocale();
  const { cart, priced, loading } = usePricedCart();

  if (!loading && (!priced || priced.lines.length === 0)) {
    return (
      <div className="container-x py-20 text-center md:py-28">
        <div className="arch girih mx-auto aspect-[3/4] w-32 bg-blush/60" aria-hidden />
        <h1 className="mt-8 font-display text-3xl">{t.cart.empty}</h1>
        <p className="mt-3 text-muted">{t.cart.emptyBody}</p>
        <Link href="/c/prayer-mats" className="btn btn-primary mt-8">
          {t.cart.emptyCta}
        </Link>
      </div>
    );
  }

  const hasProblem = priced?.lines.some((l) => l.problem);

  return (
    <div className="container-x pt-8 md:pt-12">
      <h1 className="font-display text-4xl">{t.cart.title}</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <section aria-label={t.cart.title} aria-busy={loading}>
          {!priced ? (
            <div className="space-y-4">
              {cart.lines.map((_, i) => (
                <div key={i} className="h-36 animate-pulse rounded-2xl bg-blush/40" />
              ))}
            </div>
          ) : (
            <ul className={`divide-y divide-line border-y border-line transition-opacity ${loading ? "opacity-60" : ""}`}>
              {priced.lines.map((l) => (
                <li key={l.key} className="grid grid-cols-[6rem_1fr] gap-4 py-6 sm:grid-cols-[7.5rem_1fr] sm:gap-6">
                  <Link href={`/p/${l.slug}`} className="arch relative aspect-[3/4] bg-blush">
                    {l.image && <Image src={l.image} alt={l.name} fill sizes="120px" className="object-cover" />}
                  </Link>
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <Link href={`/p/${l.slug}`} className="leading-7 hover:text-plum-700">
                          {l.name}
                        </Link>
                        {l.variantName && <p className="text-sm text-muted">{l.variantName}</p>}
                        {l.embroideryName && (
                          <p className="mt-2 inline-flex flex-wrap items-baseline gap-2 rounded-lg bg-plum-100/60 px-3 py-1 text-sm">
                            <span className="text-muted">{t.cart.embroidery}:</span>
                            <span className="thread text-lg text-plum-800">{l.embroideryName}</span>
                          </p>
                        )}
                        <p className="mt-2 text-sm text-muted">
                          {t.cart.unitPrice}: {formatPrice(l.unitPrice + l.embroideryPrice, locale)}
                        </p>
                      </div>
                      <p className="shrink-0 text-plum-800">{formatPrice(l.lineTotal, locale)}</p>
                    </div>
                    {l.problem && (
                      <p role="alert" className="mt-3 text-sm text-[#b4424f]">
                        {l.problem === "stock" ? (l.available > 0 ? t.product.lowStock(l.available) : t.product.outOfStock) : t.checkout.errors.unavailable}
                      </p>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-4 pt-4">
                      <div className="flex h-10 items-center rounded-full border border-line bg-paper">
                        <button type="button" className="grid size-10 place-items-center text-plum-800 disabled:opacity-30" onClick={() => cart.setQuantity(l.key, l.quantity - 1)} disabled={l.quantity <= 1} aria-label={t.cart.decrease}>
                          <IconMinus width={16} height={16} />
                        </button>
                        <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
                          {l.quantity}
                        </span>
                        <button type="button" className="grid size-10 place-items-center text-plum-800 disabled:opacity-30" onClick={() => cart.setQuantity(l.key, l.quantity + 1)} disabled={l.quantity >= Math.min(20, l.available)} aria-label={t.cart.increase}>
                          <IconPlus width={16} height={16} />
                        </button>
                      </div>
                      <button type="button" className="text-sm text-muted underline underline-offset-4 hover:text-plum-700" onClick={() => cart.remove(l.key)}>
                        {t.cart.remove}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link href="/shop" className="link-quiet mt-6 inline-block text-sm">
            {t.cart.continue}
          </Link>
        </section>

        <aside className="h-fit rounded-[1.75rem] bg-paper p-6 lg:sticky lg:top-28">
          {priced ? <Totals priced={priced} /> : <div className="h-32 animate-pulse rounded-xl bg-blush/40" />}
          {hasProblem ? (
            <button type="button" className="btn btn-primary mt-6 w-full" disabled>
              {t.cart.checkout}
            </button>
          ) : (
            <Link href="/checkout" className="btn btn-primary mt-6 w-full" aria-disabled={loading}>
              {t.cart.checkout}
            </Link>
          )}
          <p className="mt-4 text-center text-xs leading-6 text-muted">{t.cart.cod}</p>
        </aside>
      </div>
    </div>
  );
}
