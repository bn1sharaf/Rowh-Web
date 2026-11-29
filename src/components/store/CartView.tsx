"use client";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { sar } from "@/lib/format";
import { useCart } from "./CartContext";
import { QtyStepper } from "./QtyStepper";

export function CartView({ freeShippingThreshold, shippingFee }: { freeShippingThreshold: number; shippingFee: number }) {
  const { items, ready, subtotal, setQty, remove } = useCart();
  if (!ready) return <div className="container-x py-16"><div className="skeleton h-40" /></div>;
  const shipping = freeShippingThreshold > 0 && subtotal >= freeShippingThreshold ? 0 : shippingFee;
  return (
    <div className="container-x py-10 sm:py-14">
      <h1 className="font-display text-4xl text-plum-800">سلة التسوق</h1>
      {items.length === 0 ? (
        <div className="mx-auto mt-14 flex max-w-sm flex-col items-center text-center">
          <div className="arch grid h-36 w-28 place-items-center bg-sand"><Icon name="bag" className="h-10 w-10 text-plum-300" /></div>
          <p className="mt-6 font-display text-2xl text-plum-800">سلتك فارغة الآن</p>
          <p className="mt-2 text-ink-soft">كل هدية جميلة تبدأ بقطعة واحدة.</p>
          <Link href="/shop" className="btn-primary mt-6">ابدئي التسوق</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="hidden grid-cols-12 border-b border-sand-200 pb-3 text-sm text-ink-muted md:grid">
              <span className="col-span-6">المنتج</span><span className="col-span-2 text-center">السعر</span><span className="col-span-2 text-center">الكمية</span><span className="col-span-2 text-left">الإجمالي</span>
            </div>
            <ul className="divide-y divide-sand-200">
              {items.map((i) => (
                <li key={i.key} className="grid grid-cols-12 items-center gap-y-3 py-5">
                  <div className="col-span-12 flex gap-4 md:col-span-6">
                    <Link href={`/product/${i.slug}`} className="relative h-28 w-[84px] shrink-0 overflow-hidden arch-sm bg-sand">{i.image && <Image src={i.image} alt={i.name} fill sizes="84px" className="object-cover" />}</Link>
                    <div>
                      <Link href={`/product/${i.slug}`} className="font-medium hover:text-plum-700">{i.name}</Link>
                      {i.variantName && <p className="mt-1 text-sm text-ink-muted">اللون: {i.variantName}</p>}
                      {i.embroideryName && <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-plum-50 px-2.5 py-0.5 text-[13px] text-plum-700"><Icon name="needle" className="h-3.5 w-3.5" /> تطريز: «{i.embroideryName}»{i.embroideryFee > 0 && ` (+${sar(i.embroideryFee)})`}</p>}
                      <button onClick={() => remove(i.key)} className="mt-2 flex items-center gap-1 text-[13px] text-ink-muted hover:text-red-600"><Icon name="trash" className="h-3.5 w-3.5" /> حذف</button>
                    </div>
                  </div>
                  <span className="col-span-4 text-sm text-ink-soft md:col-span-2 md:text-center">{sar(i.unitPrice + i.embroideryFee)}</span>
                  <div className="col-span-4 flex justify-center md:col-span-2"><QtyStepper small value={i.qty} max={i.max} onChange={(q) => setQty(i.key, q)} /></div>
                  <span className="col-span-4 text-left font-medium text-plum-800 md:col-span-2">{sar((i.unitPrice + i.embroideryFee) * i.qty)}</span>
                </li>
              ))}
            </ul>
            <Link href="/shop" className="mt-4 inline-flex items-center gap-2 text-sm text-plum-700 hover:underline"><Icon name="arrowR" className="h-4 w-4" /> متابعة التسوق</Link>
          </div>
          <aside className="lg:col-span-4">
            <div className="card sticky top-28 p-6">
              <h2 className="font-display text-xl text-plum-800">ملخص الطلب</h2>
              <dl className="mt-5 space-y-3 text-[15px]">
                <div className="flex justify-between"><dt className="text-ink-soft">المجموع الفرعي</dt><dd>{sar(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-soft">الشحن (تقديري)</dt><dd>{shipping === 0 ? <span className="text-sage">مجاني</span> : sar(shipping)}</dd></div>
                <div className="flex justify-between border-t border-sand-200 pt-3 text-lg"><dt>الإجمالي</dt><dd className="font-display text-plum-800">{sar(subtotal + shipping)}</dd></div>
              </dl>
              {freeShippingThreshold > 0 && subtotal < freeShippingThreshold && <p className="mt-3 rounded-xl bg-sand px-3 py-2 text-[13px] text-ink-soft">أضيفي {sar(freeShippingThreshold - subtotal)} للحصول على شحن مجاني.</p>}
              <Link href="/checkout" className="btn-primary mt-6 w-full">إتمام الطلب</Link>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-muted"><Icon name="cash" className="h-4 w-4" /> الدفع نقداً عند الاستلام</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
