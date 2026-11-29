"use client";

import { useEffect, useState } from "react";
import { priceCartAction } from "@/app/actions";
import type { PricedCart } from "@/lib/pricing";
import { useCart, useLocale } from "./providers";

/** Prices the browser cart on the server whenever it (or the language) changes. */
export function usePricedCart() {
  const cart = useCart();
  const { locale } = useLocale();
  const [priced, setPriced] = useState<PricedCart | null>(null);
  const [loading, setLoading] = useState(true);
  const sig = JSON.stringify(cart.lines);

  useEffect(() => {
    if (!cart.ready) return;
    let live = true;
    setLoading(true);
    priceCartAction(cart.asInput())
      .then((r) => live && setPriced(r))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, cart.ready, locale]);

  return { cart, priced, loading: loading || !cart.ready };
}
