"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import type { SortKey } from "@/lib/catalog";
import { useLocale } from "./providers";

const SORTS: SortKey[] = ["featured", "best", "newest", "priceAsc", "priceDesc"];

export function FilterBar({ count, defaultSort }: { count: number; defaultSort: SortKey }) {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };
  const toggles = [
    { key: "embroidery", label: t.listing.onlyEmbroidery },
    { key: "instock", label: t.listing.onlyInStock },
    { key: "sale", label: t.listing.onlySale },
  ];
  const active = toggles.some((f) => params.get(f.key) === "1");

  return (
    <div className={`flex flex-col gap-4 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.listing.filters}>
        {toggles.map((f) => {
          const on = params.get(f.key) === "1";
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={on}
              onClick={() => update(f.key, on ? null : "1")}
              className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${on ? "border-plum-800 bg-plum-800 text-paper" : "border-line bg-paper text-ink hover:border-plum-500/50"}`}
            >
              {f.label}
            </button>
          );
        })}
        {active && (
          <button
            type="button"
            className="min-h-10 px-2 text-sm text-plum-700 underline underline-offset-4"
            onClick={() => {
              const next = new URLSearchParams(params.toString());
              toggles.forEach((f) => next.delete(f.key));
              start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
            }}
          >
            {t.listing.clear}
          </button>
        )}
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <span className="text-sm text-muted">{t.listing.count(count)}</span>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">{t.listing.sort}</span>
          <select
            value={params.get("sort") ?? defaultSort}
            onChange={(e) => update("sort", e.target.value === defaultSort ? null : e.target.value)}
            className="min-h-10 rounded-full border border-line bg-paper px-3 text-sm"
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t.listing.sorts[s]}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
