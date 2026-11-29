"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { CartLineInput } from "@/lib/validation";

/* ---------- locale ---------- */
const LocaleCtx = createContext<Locale>("ar");
export function useLocale() {
  const locale = useContext(LocaleCtx);
  return { locale, t: dictionaries[locale] };
}

/* ---------- cart ----------
 * The browser keeps only what the shopper chose (product, variant, quantity, name).
 * Prices, names and stock always come from the server (see priceCartAction). */
export type CartLine = { productId: string; variantId: string | null; quantity: number; embroideryName: string | null };
const STORAGE_KEY = "rowh-cart-v1";

export function keyOf(l: Pick<CartLine, "productId" | "variantId" | "embroideryName">) {
  return [l.productId, l.variantId ?? "", (l.embroideryName ?? "").trim()].join("|");
}

type CartApi = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  add: (l: CartLine) => void;
  setQuantity: (key: string, q: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  asInput: () => CartLineInput[];
};
const CartCtx = createContext<CartApi | null>(null);
export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}

/* ---------- toast ---------- */
type Toast = { id: number; message: string; action?: { label: string; href: string } };
const ToastCtx = createContext<(t: Omit<Toast, "id">) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function Providers({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLines(parsed.filter((l) => l && typeof l.productId === "string"));
      }
    } catch {}
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        setLines(e.newValue ? JSON.parse(e.newValue) : []);
      } catch {}
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const add = useCallback((l: CartLine) => {
    setLines((prev) => {
      const k = keyOf(l);
      const i = prev.findIndex((p) => keyOf(p) === k);
      if (i === -1) return [...prev, { ...l, embroideryName: l.embroideryName?.trim() || null }];
      const next = [...prev];
      next[i] = { ...next[i], quantity: Math.min(20, next[i].quantity + l.quantity) };
      return next;
    });
  }, []);
  const setQuantity = useCallback((key: string, q: number) => {
    setLines((prev) => prev.map((p) => (keyOf(p) === key ? { ...p, quantity: Math.max(1, Math.min(20, q)) } : p)));
  }, []);
  const remove = useCallback((key: string) => setLines((prev) => prev.filter((p) => keyOf(p) !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const cart = useMemo<CartApi>(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
      asInput: () => lines.map((l) => ({ ...l, embroideryName: l.embroideryName ?? null })),
    }),
    [lines, ready, add, setQuantity, remove, clear],
  );

  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = ++seq.current;
    setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4200);
  }, []);

  return (
    <LocaleCtx.Provider value={locale}>
      <CartCtx.Provider value={cart}>
        <ToastCtx.Provider value={push}>
          {children}
          <div className="toast-region" role="status" aria-live="polite">
            {toasts.map((t) => (
              <div key={t.id} className="toast">
                <span>{t.message}</span>
                {t.action && (
                  <a href={t.action.href} className="toast-action">
                    {t.action.label}
                  </a>
                )}
              </div>
            ))}
          </div>
        </ToastCtx.Provider>
      </CartCtx.Provider>
    </LocaleCtx.Provider>
  );
}
