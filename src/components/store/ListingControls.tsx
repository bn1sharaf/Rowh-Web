"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icon";

const SORTS = [
  ["featured", "المميزة أولاً"],
  ["best", "الأكثر مبيعاً"],
  ["newest", "الأحدث"],
  ["price-asc", "السعر: من الأقل"],
  ["price-desc", "السعر: من الأعلى"],
];

export function ListingControls({ count }: { count: number }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(sp.get("min") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");

  const set = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) v ? n.set(k, v) : n.delete(k);
    start(() => router.replace(`${path}${n.toString() ? "?" + n : ""}`, { scroll: false }));
  };
  const toggles = [
    ["emb", "قابلة للتطريز بالاسم"],
    ["stock", "المتوفر فقط"],
  ];
  const activeCount = ["emb", "stock", "min", "max"].filter((k) => sp.get(k)).length;

  return (
    <div className="sticky top-16 z-30 -mx-4 border-b border-sand-200 bg-ivory/95 px-4 py-3 backdrop-blur sm:top-[76px] sm:mx-0 sm:px-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => setOpen((v) => !v)} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${open || activeCount ? "border-plum-700 text-plum-700" : "border-sand-300 text-ink-soft hover:border-plum-300"}`} aria-expanded={open}>
            <Icon name="filter" className="h-4 w-4" /> تصفية {activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-plum-700 px-1 text-[11px] text-white">{activeCount}</span>}
          </button>
          <span className={`text-sm text-ink-muted transition-opacity ${pending ? "opacity-40" : ""}`}>{count} منتج</span>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <span className="hidden sm:inline">ترتيب:</span>
          <select value={sp.get("sort") ?? "featured"} onChange={(e) => set({ sort: e.target.value === "featured" ? null : e.target.value })} className="rounded-full border border-sand-300 bg-white py-2 pl-8 pr-4 text-sm focus:border-plum-500 focus:outline-none">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>
      {open && (
        <div className="mt-3 flex animate-fade flex-wrap items-end gap-3 pb-1">
          {toggles.map(([k, l]) => (
            <button key={k} onClick={() => set({ [k]: sp.get(k) ? null : "1" })} className={`rounded-full border px-4 py-2 text-sm transition ${sp.get(k) ? "border-plum-700 bg-plum-700 text-white" : "border-sand-300 bg-white text-ink-soft hover:border-plum-300"}`} aria-pressed={!!sp.get(k)}>
              {sp.get(k) && "✓ "}{l}
            </button>
          ))}
          <form onSubmit={(e) => (e.preventDefault(), set({ min: min || null, max: max || null }))} className="flex items-center gap-2">
            <input value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="من" aria-label="أقل سعر" className="w-20 rounded-full border border-sand-300 bg-white px-3 py-2 text-sm focus:border-plum-500 focus:outline-none" />
            <span className="text-ink-muted">–</span>
            <input value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="إلى" aria-label="أعلى سعر" className="w-20 rounded-full border border-sand-300 bg-white px-3 py-2 text-sm focus:border-plum-500 focus:outline-none" />
            <button className="rounded-full bg-plum-50 px-4 py-2 text-sm text-plum-700 hover:bg-plum-100">تطبيق السعر</button>
          </form>
          {activeCount > 0 && <button onClick={() => (setMin(""), setMax(""), set({ emb: null, stock: null, min: null, max: null }))} className="px-2 py-2 text-sm text-ink-muted underline underline-offset-4 hover:text-plum-700">مسح الكل</button>}
        </div>
      )}
    </div>
  );
}
