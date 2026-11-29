"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { sar } from "@/lib/format";
import { cleanEmbroidery, embroideryError } from "@/lib/validation";
import { useCart } from "./CartContext";
import { QtyStepper } from "./QtyStepper";
import { EmbroideryPreview } from "./EmbroideryPreview";

type Variant = { id: string; name: string; colorHex: string | null; priceDelta: number; stock: number };
type P = {
  id: string; slug: string; name: string; image: string | null; price: number; salePrice: number | null; stock: number;
  embroideryEnabled: boolean; embroideryPrice: number; embroideryMaxLength: number; embroideryInstructions: string; prepDays: number;
  variants: Variant[];
};

export function BuyBox({ product: p, whatsapp }: { product: P; whatsapp: string }) {
  const firstAvail = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  const [variantId, setVariantId] = useState<string | null>(firstAvail?.id ?? null);
  const [qty, setQty] = useState(1);
  const [emb, setEmb] = useState(false);
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const { add, setOpen } = useCart();
  const toast = useToast();
  const router = useRouter();

  const variant = p.variants.find((v) => v.id === variantId) ?? null;
  const stock = p.variants.length ? variant?.stock ?? 0 : p.stock;
  const onSale = p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price;
  const base = (onSale ? p.salePrice! : p.price) + (variant?.priceDelta ?? 0);
  const embFee = emb ? p.embroideryPrice : 0;
  const err = emb ? embroideryError(name, p.embroideryMaxLength) : null;
  const clean = cleanEmbroidery(name);
  const total = (base + embFee) * qty;
  const lowStock = stock > 0 && stock <= 3;

  const prepText = useMemo(() => {
    const d = p.prepDays + (emb ? 0 : 0);
    return d <= 1 ? "يوم عمل واحد" : d === 2 ? "يومي عمل" : d <= 10 ? `${d} أيام عمل` : `${d} يوم عمل`;
  }, [p.prepDays, emb]);

  const canAdd = stock > 0 && (!p.variants.length || !!variant) && (!emb || (!err && confirmed));

  function submit(buyNow: boolean) {
    setTouched(true);
    if (stock <= 0) return;
    if (emb && err) return toast({ title: "راجعي الاسم", body: err, tone: "error" });
    if (emb && !confirmed) return toast({ title: "أكدي الاسم أولاً", body: "ضعي علامة على مربع المراجعة تحت المعاينة.", tone: "error" });
    add({
      productId: p.id, variantId: variant?.id ?? null, slug: p.slug, name: p.name, image: p.image, variantName: variant?.name ?? null,
      unitPrice: base, embroideryName: emb ? clean : null, embroideryFee: embFee, prepDays: p.prepDays, qty, max: Math.max(1, Math.min(stock, 20)),
    });
    if (buyNow) router.push("/checkout");
    else {
      toast({ title: "أضيفت إلى السلة", body: emb ? `${p.name} · تطريز «${clean}»` : p.name });
      setOpen(true);
    }
  }

  return (
    <div className="mt-6">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-3xl text-plum-700">{sar(base)}</span>
        {onSale && <s className="text-lg text-ink-muted">{sar(p.price + (variant?.priceDelta ?? 0))}</s>}
        {onSale && <span className="rounded-full bg-plum-50 px-2.5 py-1 text-xs text-plum-700">وفّري {sar(p.price - p.salePrice!)}</span>}
      </div>
      <p className={`mt-2 flex items-center gap-2 text-sm ${stock === 0 ? "text-red-600" : lowStock ? "text-amber-700" : "text-sage"}`}>
        <span className={`h-2 w-2 rounded-full ${stock === 0 ? "bg-red-500" : lowStock ? "bg-amber-500" : "bg-sage"}`} />
        {stock === 0 ? "نفدت الكمية حالياً" : lowStock ? `متبقٍ ${stock} فقط` : "متوفر"}
      </p>

      {p.variants.length > 0 && (
        <fieldset className="mt-6">
          <legend className="mb-3 text-sm text-ink-soft">اللون: <b className="font-medium text-ink">{variant?.name}</b></legend>
          <div className="flex flex-wrap gap-2.5">
            {p.variants.map((v) => (
              <button key={v.id} type="button" onClick={() => (setVariantId(v.id), setQty(1))} disabled={v.stock <= 0} aria-pressed={v.id === variantId} title={v.stock <= 0 ? `${v.name} (نفد)` : v.name}
                className={`relative flex items-center gap-2 rounded-full border py-1.5 pl-4 pr-1.5 text-sm transition ${v.id === variantId ? "border-plum-700 bg-plum-50 text-plum-800" : "border-sand-300 bg-white text-ink-soft hover:border-plum-300"} disabled:cursor-not-allowed disabled:opacity-40`}>
                <span className="h-7 w-7 rounded-full ring-1 ring-black/10" style={{ background: v.colorHex || "#eee" }} />
                {v.name}
                {v.stock <= 0 && <span className="absolute inset-x-3 top-1/2 h-px -rotate-6 bg-ink-muted" />}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {p.embroideryEnabled && (
        <section className={`mt-6 overflow-hidden rounded-3xl border transition-colors ${emb ? "border-plum-200 bg-white shadow-soft" : "border-sand-300 bg-white/60"}`} aria-labelledby="emb-title">
          <label className="flex cursor-pointer items-center gap-4 p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-plum-50 text-plum-700"><Icon name="needle" /></span>
            <span className="flex-1">
              <span id="emb-title" className="block font-medium text-ink">طرّزي اسمها على السجادة</span>
              <span className="text-[13px] text-ink-muted">{p.embroideryPrice > 0 ? `+ ${sar(p.embroideryPrice)}` : "بدون رسوم إضافية"} · يحتاج تجهيزاً إضافياً</span>
            </span>
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${emb ? "bg-plum-700" : "bg-sand-300"}`}>
              <input type="checkbox" className="peer sr-only" checked={emb} onChange={(e) => (setEmb(e.target.checked), setConfirmed(false))} />
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${emb ? "right-6" : "right-1"}`} />
            </span>
          </label>
          {emb && (
            <div className="animate-fade border-t border-sand-200 p-4 pt-5">
              <label htmlFor="emb-name" className="label">الاسم المراد تطريزه</label>
              <div className="relative">
                <input id="emb-name" value={name} maxLength={p.embroideryMaxLength + 5} onChange={(e) => (setName(e.target.value), setConfirmed(false))} onBlur={() => setTouched(true)} placeholder="مثال: نورة" className={`input pl-16 text-lg ${touched && err ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`} aria-invalid={!!(touched && err)} aria-describedby="emb-help" />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs tabular-nums text-ink-muted">{[...clean].length}/{p.embroideryMaxLength}</span>
              </div>
              <p id="emb-help" className={`mt-1.5 text-[13px] ${touched && err ? "text-red-600" : "text-ink-muted"}`}>{touched && err ? err : p.embroideryInstructions || "يُطرّز الاسم كما تكتبينه تماماً، فراجعي الحروف والهمزات."}</p>
              <EmbroideryPreview name={clean} fabric={variant?.colorHex || "#F4EFE6"} />
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-plum-50/70 p-3.5 text-[14px] leading-6 text-ink">
                <input type="checkbox" checked={confirmed} disabled={!!err} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-plum-700" />
                <span>راجعت الاسم «<b>{clean || "…"}</b>» وأعرف أن القطعة المطرزة تُصنع خصيصاً لي وتحتاج <b>{prepText}</b> للتجهيز قبل الشحن.</span>
              </label>
            </div>
          )}
        </section>
      )}

      <div className="mt-6 flex items-center gap-3">
        <QtyStepper value={qty} max={Math.max(1, Math.min(stock, 20))} onChange={setQty} />
        <button onClick={() => submit(false)} disabled={stock <= 0} className={`btn-primary h-12 flex-1 text-base ${!canAdd && stock > 0 ? "opacity-80" : ""}`}>
          <Icon name="bag" className="h-5 w-5" /> {stock <= 0 ? "نفدت الكمية" : `أضيفي للسلة · ${sar(total)}`}
        </button>
      </div>
      <button onClick={() => submit(true)} disabled={stock <= 0} className="btn-outline mt-3 h-12 w-full text-base">اشتري الآن</button>
      {stock <= 0 && whatsapp && (
        <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`السلام عليكم، أرغب بمعرفة موعد توفر: ${p.name}`)}`} target="_blank" rel="noopener" className="mt-3 flex items-center justify-center gap-2 text-sm text-plum-700 underline underline-offset-4">
          <Icon name="whatsapp" className="h-4 w-4" /> أبلغوني عبر واتساب عند توفرها
        </a>
      )}
      <p className="mt-4 text-center text-[13px] text-ink-muted">التجهيز خلال {prepText} · الدفع نقداً عند الاستلام</p>
    </div>
  );
}
