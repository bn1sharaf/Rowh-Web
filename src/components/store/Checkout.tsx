"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { sar } from "@/lib/format";
import { SAUDI_CITIES } from "@/lib/validation";
import { useCart } from "./CartContext";

type Quote = {
  lines: { productId: string; variantId: string | null; name: string; image: string | null; variantName: string | null; embroideryName: string | null; embroideryFee: number; unitPrice: number; qty: number; lineTotal: number; available: number; error?: string }[];
  subtotal: number; embroideryFee: number; discount: number; shipping: number; total: number; couponError: string | null; coupon: { code: string } | null; ok: boolean;
};

const STEPS = ["المراجعة", "التوصيل", "التأكيد"];

export function Checkout({ deliveryInfo }: { deliveryInfo: string }) {
  const { items, ready, clear } = useCart();
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState<Quote | null>(null);
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<string | undefined>();
  const [form, setForm] = useState({ name: "", phone: "", city: "", district: "", address: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const hp = useRef<HTMLInputElement>(null);

  // restore saved delivery details (convenience only)
  useEffect(() => {
    try { const s = localStorage.getItem("rowh_checkout"); if (s) setForm((f) => ({ ...f, ...JSON.parse(s), notes: "" })); } catch {}
  }, []);

  const payload = useCallback(() => items.map((i) => ({ productId: i.productId, variantId: i.variantId ?? null, qty: i.qty, embroideryName: i.embroideryName ?? null })), [items]);
  useEffect(() => {
    if (!ready || items.length === 0) return;
    const ctrl = new AbortController();
    fetch("/api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: payload(), coupon: applied }), signal: ctrl.signal })
      .then((r) => r.json()).then(setQ).catch(() => {});
    return () => ctrl.abort();
  }, [ready, items, applied, payload]);

  useEffect(() => {
    if (q?.couponError && applied) { toast({ title: "كود الخصم", body: q.couponError, tone: "error" }); setApplied(undefined); }
  }, [q?.couponError, applied, toast]);

  if (!ready) return <div className="container-x py-16"><div className="skeleton h-64" /></div>;
  if (items.length === 0) return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <p className="font-display text-3xl text-plum-800">لا توجد منتجات في سلتك</p>
      <Link href="/shop" className="btn-primary mt-6">تصفحي المنتجات</Link>
    </div>
  );

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setForm({ ...form, [k]: e.target.value }); setErrors((x) => ({ ...x, [k]: "" })); };

  function validate() {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "اكتبي الاسم";
    const digits = form.phone.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, "").replace(/^(00966|966|0)/, "");
    if (!/^5\d{8}$/.test(digits)) e.phone = "رقم جوال سعودي يبدأ بـ 05";
    if (!form.city.trim()) e.city = "اختاري المدينة";
    if (form.district.trim().length < 2) e.district = "اكتبي الحي";
    if (form.address.trim().length < 5) e.address = "اكتبي الشارع ورقم المبنى أو وصفاً واضحاً";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) { setStep(1); document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(); return; }
    if (q && !q.ok) { toast({ title: "راجعي السلة", body: "بعض المنتجات تحتاج تعديلاً قبل إرسال الطلب.", tone: "error" }); return; }
    setBusy(true); setStep(2);
    try {
      const r = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ customer: form, items: payload(), coupon: applied, website: hp.current?.value || undefined }) });
      const j = await r.json();
      if (!r.ok) {
        if (j.field && j.field in form) setErrors({ [j.field]: j.error });
        throw new Error(j.error);
      }
      try { const { notes, ...keep } = form; void notes; localStorage.setItem("rowh_checkout", JSON.stringify(keep)); sessionStorage.setItem(`rowh_wa_${j.number}`, j.whatsappUrl || ""); } catch {}
      clear();
      router.push(`/order/${j.number}?t=${j.token}&new=1`);
    } catch (err) {
      setStep(1);
      toast({ title: "لم يُرسل الطلب", body: (err as Error).message || "تحققي من اتصالك وحاولي مرة أخرى.", tone: "error" });
      setBusy(false);
    }
  }

  const field = (k: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`f-${k}`} className="label">{label}</label>
      <input id={`f-${k}`} value={form[k]} onChange={set(k)} onFocus={() => setStep(1)} className={`input ${errors[k] ? "border-red-300" : ""}`} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <p className="mt-1 text-[13px] text-red-600">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="container-x py-10 sm:py-14">
      <h1 className="font-display text-4xl text-plum-800">إتمام الطلب</h1>
      <ol className="mt-6 flex items-center gap-2 text-sm" aria-label="خطوات الطلب">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs transition-colors ${i <= step ? "bg-plum-700 text-white" : "bg-sand-200 text-ink-muted"}`}>{i < step ? "✓" : i + 1}</span>
            <span className={i <= step ? "text-plum-800" : "text-ink-muted"}>{s}</span>
            {i < STEPS.length - 1 && <span className={`mx-1 h-px w-6 sm:w-12 ${i < step ? "bg-plum-700" : "bg-sand-300"}`} />}
          </li>
        ))}
      </ol>

      <form onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-12" noValidate>
        <div className="space-y-8 lg:col-span-7">
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-xl text-plum-800">بيانات التوصيل</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {field("name", "الاسم الكامل", { autoComplete: "name", placeholder: "اسم المستلمة" })}
              {field("phone", "رقم الجوال", { autoComplete: "tel", inputMode: "tel", dir: "ltr", placeholder: "05XXXXXXXX", className: `input text-right ${errors.phone ? "border-red-300" : ""}` })}
              <div>
                <label htmlFor="f-city" className="label">المدينة</label>
                <input id="f-city" list="cities" value={form.city} onChange={set("city")} onFocus={() => setStep(1)} autoComplete="address-level2" placeholder="اختاري أو اكتبي المدينة" className={`input ${errors.city ? "border-red-300" : ""}`} aria-invalid={!!errors.city} />
                <datalist id="cities">{SAUDI_CITIES.map((c) => <option key={c} value={c} />)}</datalist>
                {errors.city && <p className="mt-1 text-[13px] text-red-600">{errors.city}</p>}
              </div>
              {field("district", "الحي", { autoComplete: "address-level3", placeholder: "مثال: النرجس" })}
              <div className="sm:col-span-2">
                <label htmlFor="f-address" className="label">العنوان بالتفصيل</label>
                <textarea id="f-address" rows={2} value={form.address} onChange={set("address")} onFocus={() => setStep(1)} autoComplete="street-address" placeholder="الشارع، رقم المبنى، أو العنوان الوطني المختصر" className={`input ${errors.address ? "border-red-300" : ""}`} aria-invalid={!!errors.address} />
                {errors.address && <p className="mt-1 text-[13px] text-red-600">{errors.address}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="f-notes" className="label">ملاحظات إضافية <span className="text-ink-muted">(اختياري)</span></label>
                <textarea id="f-notes" rows={2} value={form.notes} onChange={set("notes")} placeholder="مثال: الطلب هدية، الرجاء عدم وضع الفاتورة داخل الصندوق" className="input" />
              </div>
              <input ref={hp} name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            </div>
          </section>
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-xl text-plum-800">طريقة الدفع</h2>
            <label className="mt-5 flex items-center gap-4 rounded-2xl border-2 border-plum-700 bg-plum-50/50 p-4">
              <input type="radio" checked readOnly className="h-4 w-4 accent-plum-700" />
              <Icon name="cash" className="h-6 w-6 text-plum-700" />
              <span><b className="block font-medium">الدفع عند الاستلام</b><span className="text-[13px] text-ink-soft">نقداً أو شبكة عند المندوب حسب شركة الشحن</span></span>
            </label>
            <p className="mt-4 flex gap-2 text-[13.5px] leading-6 text-ink-soft"><Icon name="whatsapp" className="mt-0.5 h-5 w-5 shrink-0 text-[#1f9e55]" /> بعد إرسال الطلب نفتح لك واتساب برسالة جاهزة فيها تفاصيل طلبك لتأكيده معنا. طلبك محفوظ لدينا حتى لو لم تُرسلي الرسالة.</p>
            <p className="mt-2 text-[13px] text-ink-muted">{deliveryInfo}</p>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="card sticky top-28 p-6 sm:p-8">
            <h2 className="font-display text-xl text-plum-800">طلبك</h2>
            {!q ? <div className="mt-5 space-y-3">{[0, 1].map((i) => <div key={i} className="skeleton h-16" />)}</div> : (
              <ul className="mt-5 divide-y divide-sand-200">
                {q.lines.map((l, k) => (
                  <li key={k} className="flex gap-3 py-3">
                    <div className="relative h-16 w-12 shrink-0 overflow-hidden arch-sm bg-sand">
                      {l.image && <Image src={l.image} alt="" fill sizes="48px" className="object-cover" />}
                      <span className="absolute -left-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-plum-700 px-1 text-[11px] text-white">{l.qty}</span>
                    </div>
                    <div className="min-w-0 flex-1 text-[14px]">
                      <p className="font-medium">{l.name}</p>
                      {l.variantName && <p className="text-ink-muted">{l.variantName}</p>}
                      {l.embroideryName && <p className="text-plum-700">✦ تطريز: «{l.embroideryName}»</p>}
                      {l.error && <p className="mt-1 text-red-600">{l.error} · <Link href="/cart" className="underline">عدّلي السلة</Link></p>}
                    </div>
                    <span className="text-[14px]">{sar(l.lineTotal)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex gap-2">
              <label htmlFor="coupon" className="sr-only">كود الخصم</label>
              <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="كود الخصم" dir="ltr" className="input py-2.5 text-right" />
              <button type="button" onClick={() => setApplied(coupon.trim() || undefined)} className="btn-outline shrink-0 px-5 py-2.5 text-sm">تطبيق</button>
            </div>
            {q?.coupon && <p className="mt-2 text-[13px] text-sage">✓ تم تطبيق الكود {q.coupon.code}</p>}
            {q && (
              <dl className="mt-5 space-y-2.5 border-t border-sand-200 pt-4 text-[15px]">
                <div className="flex justify-between"><dt className="text-ink-soft">المنتجات</dt><dd>{sar(q.subtotal)}</dd></div>
                {q.embroideryFee > 0 && <div className="flex justify-between"><dt className="text-ink-soft">التطريز</dt><dd>{sar(q.embroideryFee)}</dd></div>}
                {q.discount > 0 && <div className="flex justify-between text-sage"><dt>الخصم</dt><dd>-{sar(q.discount)}</dd></div>}
                <div className="flex justify-between"><dt className="text-ink-soft">الشحن</dt><dd>{q.shipping === 0 ? <span className="text-sage">مجاني</span> : sar(q.shipping)}</dd></div>
                <div className="flex justify-between border-t border-sand-200 pt-3 text-lg"><dt>الإجمالي</dt><dd className="font-display text-2xl text-plum-800">{sar(q.total)}</dd></div>
              </dl>
            )}
            <button disabled={busy || !q} className="btn-primary mt-6 h-14 w-full text-base">
              {busy ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> جارٍ إرسال الطلب…</> : <>تأكيد الطلب · الدفع عند الاستلام</>}
            </button>
            <p className="mt-3 text-center text-xs text-ink-muted">بالضغط على التأكيد توافقين على <Link href="/p/terms" className="underline">الشروط</Link> و<Link href="/p/returns" className="underline">سياسة الاستبدال</Link>.</p>
          </div>
        </aside>
      </form>
    </div>
  );
}
