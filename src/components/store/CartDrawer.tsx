"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { Icon } from "@/components/ui/Icon";
import { sar } from "@/lib/format";
import { useCart } from "./CartContext";
import { QtyStepper } from "./QtyStepper";

export function CartDrawer({ freeShippingThreshold }: { freeShippingThreshold: number }) {
  const { open, setOpen, items, subtotal, setQty, remove } = useCart();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, setOpen]);
  if (!open) return null;
  const left = freeShippingThreshold - subtotal;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="سلة التسوق">
      <div className="absolute inset-0 animate-fade bg-plum-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <aside className="absolute inset-y-0 left-0 flex w-full max-w-md animate-drawer flex-col bg-ivory shadow-lift">
        <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
          <h2 className="font-display text-xl text-plum-800">سلتك</h2>
          <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-plum-50" aria-label="إغلاق السلة">
            <Icon name="close" />
          </button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="arch mb-6 grid h-28 w-20 place-items-center bg-sand"><Icon name="bag" className="h-8 w-8 text-plum-300" /></div>
            <p className="font-display text-xl text-plum-800">سلتك تنتظر أول قطعة</p>
            <p className="mt-2 text-sm text-ink-soft">ابدئي بسجادة تحمل اسم من تحبين.</p>
            <Link href="/category/embroidered-prayer-mats" onClick={() => setOpen(false)} className="btn-primary mt-6">تصفحي السجادات المطرزة</Link>
          </div>
        ) : (
          <>
            {freeShippingThreshold > 0 && (
              <div className="border-b border-sand-200 px-5 py-3 text-[13px] text-ink-soft">
                {left > 0 ? <>أضيفي <b className="text-plum-700">{sar(left)}</b> ويصلك الطلب بشحن مجاني</> : <span className="text-sage">✓ طلبك مؤهل للشحن المجاني</span>}
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-sand-200"><div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }} /></div>
              </div>
            )}
            <ul className="flex-1 divide-y divide-sand-200 overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4 py-4">
                  <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="relative h-24 w-[72px] shrink-0 overflow-hidden arch-sm bg-sand">
                    {i.image && <Image src={i.image} alt={i.name} fill sizes="72px" className="object-cover" />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="text-[15px] font-medium leading-6 hover:text-plum-700">{i.name}</Link>
                      <button onClick={() => remove(i.key)} className="text-ink-muted hover:text-red-600" aria-label={`حذف ${i.name}`}><Icon name="trash" className="h-4 w-4" /></button>
                    </div>
                    {i.variantName && <p className="text-[13px] text-ink-muted">اللون: {i.variantName}</p>}
                    {i.embroideryName && <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-plum-50 px-2 py-0.5 text-[12.5px] text-plum-700"><Icon name="needle" className="h-3.5 w-3.5" /> تطريز: «{i.embroideryName}»</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <QtyStepper value={i.qty} max={i.max} onChange={(q) => setQty(i.key, q)} small />
                      <span className="text-[15px] text-plum-800">{sar((i.unitPrice + i.embroideryFee) * i.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-sand-200 bg-white px-5 pb-5 pt-4">
              <div className="flex items-center justify-between text-[15px]"><span className="text-ink-soft">المجموع الفرعي</span><span className="font-medium text-plum-800">{sar(subtotal)}</span></div>
              <p className="mt-1 text-xs text-ink-muted">الشحن يُحسب في الخطوة التالية · الدفع عند الاستلام</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary mt-4 w-full">إتمام الطلب</Link>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={() => setOpen(false)} className="btn-outline py-2.5 text-sm">عرض السلة</Link>
                <button onClick={() => setOpen(false)} className="btn-ghost py-2.5 text-sm">متابعة التسوق</button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
