"use client";
import { Icon } from "@/components/ui/Icon";
export function QtyStepper({ value, max, onChange, small }: { value: number; max: number; onChange: (n: number) => void; small?: boolean }) {
  const h = small ? "h-8" : "h-12";
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-sand-300 bg-white`}>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} className={`grid ${small ? "w-8" : "w-11"} h-full place-items-center rounded-full text-plum-700 hover:bg-plum-50 disabled:opacity-30`} aria-label="زيادة الكمية"><Icon name="plus" className="h-4 w-4" /></button>
      <span className={`min-w-[2ch] text-center ${small ? "text-sm" : "text-base"} tabular-nums`} aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} className={`grid ${small ? "w-8" : "w-11"} h-full place-items-center rounded-full text-plum-700 hover:bg-plum-50 disabled:opacity-30`} aria-label="إنقاص الكمية"><Icon name="minus" className="h-4 w-4" /></button>
    </div>
  );
}
