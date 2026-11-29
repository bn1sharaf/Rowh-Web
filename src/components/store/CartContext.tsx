"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string;
  productId: string;
  variantId?: string | null;
  slug: string;
  name: string;
  image?: string | null;
  variantName?: string | null;
  unitPrice: number; // product price incl. variant delta (display only; server re-prices)
  embroideryName?: string | null;
  embroideryFee: number;
  prepDays: number;
  qty: number;
  max: number;
};

type CartCtx = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (i: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const STORE_KEY = "rowh_cart_v1";
export const cartKey = (i: { productId: string; variantId?: string | null; embroideryName?: string | null }) =>
  [i.productId, i.variantId ?? "", (i.embroideryName ?? "").trim()].join("|");

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const add = useCallback((i: Omit<CartItem, "key">) => {
    const key = cartKey(i);
    setItems((xs) => {
      const found = xs.find((x) => x.key === key);
      if (found) return xs.map((x) => (x.key === key ? { ...x, qty: Math.min(x.max, x.qty + i.qty), max: i.max, unitPrice: i.unitPrice } : x));
      return [...xs, { ...i, key, qty: Math.min(i.max, i.qty) }];
    });
  }, []);
  const setQty = useCallback((key: string, qty: number) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, qty: Math.max(1, Math.min(x.max, qty)) } : x))), []);
  const remove = useCallback((key: string) => setItems((xs) => xs.filter((x) => x.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((a, b) => a + b.qty, 0);
    const subtotal = items.reduce((a, b) => a + (b.unitPrice + b.embroideryFee) * b.qty, 0);
    return { items, ready, count, subtotal, open, setOpen, add, setQty, remove, clear };
  }, [items, ready, open, add, setQty, remove, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
