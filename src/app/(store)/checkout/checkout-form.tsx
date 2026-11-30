"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createOrderAction } from "@/app/actions";
import { CompactLines, Totals } from "@/components/order-summary";
import { useLocale } from "@/components/providers";
import { usePricedCart } from "@/components/use-priced-cart";
import { IconCash } from "@/components/icons";
import { formatPrice } from "@/lib/money";

const CITIES_AR = ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "الخبر", "الظهران", "الأحساء", "الطائف", "تبوك", "بريدة", "عنيزة", "حائل", "أبها", "خميس مشيط", "جازان", "نجران", "الجبيل", "ينبع", "القطيف", "الباحة", "سكاكا", "عرعر"];
const CITIES_EN = ["Riyadh", "Jeddah", "Makkah", "Madinah", "Dammam", "Khobar", "Dhahran", "Al Ahsa", "Taif", "Tabuk", "Buraydah", "Unaizah", "Hail", "Abha", "Khamis Mushait", "Jazan", "Najran", "Jubail", "Yanbu", "Qatif", "Al Baha", "Sakaka", "Arar"];

type Field = "customerName" | "phone" | "city" | "district" | "address" | "notes";

export function CheckoutForm() {
  const { locale, t } = useLocale();
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<string | null>(null);
  const { cart, priced, loading } = usePricedCart(coupon);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const errText: Record<string, string> = {
    name: t.checkout.errors.name,
    phone: t.checkout.errors.phone,
    city: t.checkout.errors.city,
    district: t.checkout.errors.district,
    address: t.checkout.errors.address,
  };

  if (!loading && (!priced || priced.lines.length === 0)) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="font-display text-3xl">{t.cart.empty}</h1>
        <Link href="/c/prayer-mats" className="btn btn-primary mt-8">
          {t.cart.emptyCta}
        </Link>
      </div>
    );
  }

  const blocked = priced?.lines.some((l) => l.problem);

  function clientValidate(data: Record<Field, string>) {
    const e: Partial<Record<Field, string>> = {};
    if (data.customerName.trim().length < 2) e.customerName = errText.name;
    const digits = data.phone.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d]/g, "");
    if (!/^(?:966|00966|0)?5\d{8}$/.test(digits)) e.phone = errText.phone;
    if (data.city.trim().length < 2) e.city = errText.city;
    if (data.district.trim().length < 2) e.district = errText.district;
    if (data.address.trim().length < 6) e.address = errText.address;
    return e;
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(["customerName", "phone", "city", "district", "address", "notes"].map((k) => [k, String(fd.get(k) ?? "")])) as Record<Field, string>;
    const ce = clientValidate(data);
    setErrors(ce);
    setFormError(null);
    if (Object.keys(ce).length) {
      document.querySelector<HTMLInputElement>(`[name="${Object.keys(ce)[0]}"]`)?.focus();
      return;
    }
    start(async () => {
      const res = await createOrderAction({ lines: cart.asInput(), customer: data, couponCode: priced?.coupon?.code ?? null });
      if (res.ok) {
        cart.clear();
        router.replace(`/order/${res.orderId}`);
        return;
      }
      if (res.fieldErrors) {
        const fe: Partial<Record<Field, string>> = {};
        for (const [k, v] of Object.entries(res.fieldErrors)) fe[k as Field] = errText[v] ?? t.checkout.errors.generic;
        setErrors(fe);
      } else if (res.error === "stock") setFormError(t.checkout.errors.stock(res.productName ?? ""));
      else if (res.error === "unavailable") setFormError(t.checkout.errors.unavailable);
      else if (res.error === "coupon") setFormError(t.checkout.errors.coupon);
      else setFormError(t.checkout.errors.generic);
    });
  };

  const field = (name: Field, label: string, opts: { type?: string; hint?: string; autoComplete?: string; textarea?: boolean; list?: string; dir?: "ltr"; inputMode?: "tel" } = {}) => (
    <div>
      <label htmlFor={`f-${name}`} className="mb-2 block text-sm text-muted">
        {label}
      </label>
      {opts.textarea ? (
        <textarea id={`f-${name}`} name={name} rows={3} className="field resize-y" placeholder={opts.hint} aria-invalid={!!errors[name]} aria-describedby={`e-${name}`} autoComplete={opts.autoComplete} />
      ) : (
        <input
          id={`f-${name}`}
          name={name}
          type={opts.type ?? "text"}
          className="field"
          placeholder={opts.hint}
          aria-invalid={!!errors[name]}
          aria-describedby={`e-${name}`}
          autoComplete={opts.autoComplete}
          list={opts.list}
          dir={opts.dir}
          inputMode={opts.inputMode}
        />
      )}
      <p id={`e-${name}`} className="mt-1 min-h-5 text-sm text-[#b4424f]">
        {errors[name]}
      </p>
    </div>
  );

  return (
    <div className="container-x pt-8 md:pt-12">
      <h1 className="font-display text-4xl">{t.checkout.title}</h1>
      <ol className="mt-6 flex flex-wrap items-center gap-3 text-sm" aria-label={t.checkout.title}>
        {t.checkout.steps.map((s, i) => (
          <li key={s} className="flex items-center gap-3" aria-current={i === 1 ? "step" : undefined}>
            {i > 0 && <span className="h-px w-6 bg-line" aria-hidden />}
            <span className={`grid size-7 place-items-center rounded-full text-xs ${i < 1 ? "bg-sage text-paper" : i === 1 ? "bg-plum-800 text-paper" : "border border-line text-muted"}`}>{i + 1}</span>
            <span className={i === 1 ? "text-plum-900" : "text-muted"}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <form onSubmit={onSubmit} noValidate className="space-y-2">
          <h2 className="mb-6 font-display text-2xl">{t.checkout.details}</h2>
          <div className="grid gap-x-5 sm:grid-cols-2">
            {field("customerName", t.checkout.name, { autoComplete: "name" })}
            {field("phone", t.checkout.phone, { type: "tel", hint: t.checkout.phoneHint, autoComplete: "tel", dir: "ltr", inputMode: "tel" })}
            {field("city", t.checkout.city, { list: "cities", autoComplete: "address-level2" })}
            {field("district", t.checkout.district, { autoComplete: "address-level3" })}
          </div>
          <datalist id="cities">
            {(locale === "ar" ? CITIES_AR : CITIES_EN).map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {field("address", t.checkout.address, { hint: t.checkout.addressHint, autoComplete: "street-address" })}
          {field("notes", t.checkout.notes, { textarea: true })}

          <fieldset className="pt-4">
            <legend className="mb-3 font-display text-xl text-plum-900">{t.checkout.payment}</legend>
            <label className="flex items-start gap-4 rounded-2xl border border-plum-800 bg-paper p-4">
              <input type="radio" name="payment" defaultChecked className="mt-1.5 accent-plum-800" />
              <span>
                <span className="flex items-center gap-2 font-medium">
                  <IconCash className="text-gold" /> {t.checkout.cod}
                </span>
                <span className="mt-1 block text-sm text-muted">{t.checkout.codBody}</span>
              </span>
            </label>
          </fieldset>

          {formError && (
            <p role="alert" className="rounded-xl bg-[#b4424f]/10 px-4 py-3 text-sm text-[#8e2a36]">
              {formError}
            </p>
          )}
          <div className="pt-4">
            <button className="btn btn-primary w-full sm:w-auto sm:min-w-64" disabled={pending || loading || blocked}>
              {pending ? t.checkout.submitting : t.checkout.submit}
            </button>
            {blocked && (
              <p className="mt-3 text-sm text-[#b4424f]">
                {t.checkout.errors.unavailable}{" "}
                <Link href="/cart" className="underline">
                  {t.cart.title}
                </Link>
              </p>
            )}
          </div>
        </form>

        <aside className="h-fit rounded-[1.75rem] bg-paper p-6 lg:sticky lg:top-28" aria-label={t.checkout.review}>
          <h2 className="font-display text-xl">{t.checkout.review}</h2>
          {priced ? (
            <>
              <CompactLines priced={priced} />
              <div className="mt-2 border-t border-line pt-4">
                {priced.coupon ? (
                  <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-[#e4ebdc] px-3 py-2 text-sm text-sage">
                    <span>{t.cart.couponApplied(priced.coupon.code)}</span>
                    <button type="button" className="underline underline-offset-4" onClick={() => { setCoupon(null); setCouponInput(""); }}>
                      {t.cart.couponRemove}
                    </button>
                  </div>
                ) : (
                  <form
                    className="mb-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCoupon(couponInput.trim() || null);
                    }}
                  >
                    <label htmlFor="coupon" className="mb-2 block text-sm text-muted">
                      {t.cart.coupon}
                    </label>
                    <div className="flex gap-2">
                      <input id="coupon" dir="ltr" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder={t.cart.couponPlaceholder} className="field min-h-11 flex-1 uppercase" aria-describedby="coupon-err" autoComplete="off" />
                      <button className="btn btn-outline min-h-11 px-4 text-sm" disabled={!couponInput.trim() || loading}>
                        {t.cart.couponApply}
                      </button>
                    </div>
                    <p id="coupon-err" role="alert" className="mt-1 min-h-5 text-sm text-[#b4424f]">
                      {coupon && priced.couponError
                        ? priced.couponError === "minOrder"
                          ? t.cart.couponErrors.minOrder(formatPrice(priced.couponMinOrder, locale))
                          : t.cart.couponErrors[priced.couponError]
                        : ""}
                    </p>
                  </form>
                )}
                <Totals priced={priced} />
              </div>
            </>
          ) : (
            <div className="mt-4 h-48 animate-pulse rounded-xl bg-blush/40" />
          )}
          <Link href="/cart" className="link-quiet mt-5 inline-block text-sm">
            {t.cart.title}
          </Link>
        </aside>
      </div>
    </div>
  );
}
