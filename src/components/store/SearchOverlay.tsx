"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { sar } from "@/lib/format";

type Hit = { slug: string; name: string; image: string | null; price: number; salePrice: number | null };

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    ref.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return setHits(null);
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/products?q=${encodeURIComponent(term)}&limit=6`, { signal: ctrl.signal });
        const j = await r.json();
        setHits(j.products);
      } catch {}
      setLoading(false);
    }, 220);
    return () => (clearTimeout(t), ctrl.abort());
  }, [q]);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="البحث">
      <div className="absolute inset-0 animate-fade bg-plum-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-0 max-w-2xl animate-rise bg-ivory p-4 shadow-lift sm:mt-20 sm:rounded-3xl sm:p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) {
              onClose();
              router.push(`/search?q=${encodeURIComponent(q.trim())}`);
            }
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
            <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="ابحثي عن سجادة، مبخرة، هدية…" className="input h-12 pr-11 text-base" aria-label="كلمة البحث" />
          </div>
          <button type="button" onClick={onClose} className="grid h-12 w-12 place-items-center rounded-full hover:bg-plum-50" aria-label="إغلاق">
            <Icon name="close" />
          </button>
        </form>
        <div className="mt-4 max-h-[60vh] overflow-y-auto">
          {loading && !hits && <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-16" />)}</div>}
          {hits && hits.length === 0 && <p className="py-8 text-center text-ink-soft">لم نجد نتائج لـ «{q}». جربي كلمة أبسط مثل «سجادة» أو «هدية».</p>}
          {hits && hits.length > 0 && (
            <ul className="divide-y divide-sand-200">
              {hits.map((h) => (
                <li key={h.slug}>
                  <Link href={`/product/${h.slug}`} onClick={onClose} className="flex items-center gap-4 rounded-xl px-2 py-3 hover:bg-white">
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden arch-sm bg-sand">{h.image && <Image src={h.image} alt="" fill sizes="48px" className="object-cover" />}</div>
                    <span className="flex-1 text-[15px]">{h.name}</span>
                    <span className="text-sm text-plum-700">{sar(h.salePrice ?? h.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!hits && !loading && (
            <div className="flex flex-wrap gap-2 pt-1">
              {["سجادة بالاسم", "سجادة مخمل", "هدية", "مبخرة"].map((t) => (
                <button key={t} onClick={() => setQ(t)} className="rounded-full border border-sand-300 px-4 py-1.5 text-sm text-ink-soft hover:border-plum-300 hover:text-plum-700">{t}</button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
