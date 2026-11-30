"use client";

import { useRef, useState } from "react";
import { ActionForm, Check, Field, SubmitButton, type FormAction } from "./forms";
import { useImageUpload } from "./image-upload";

type Img = { url: string; altAr: string; altEn: string };
type Spec = { labelAr: string; labelEn: string; valueAr: string; valueEn: string };
type Variant = { id?: string; nameAr: string; nameEn: string; colorHex: string; sku: string; priceDelta: string; stock: string; active: boolean };

export type ProductFormValues = {
  id?: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  sku: string;
  shortAr: string;
  shortEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: string;
  salePrice: string;
  stock: number;
  active: boolean;
  featured: boolean;
  isNew: boolean;
  categoryIds: string[];
  embroideryEnabled: boolean;
  embroideryMaxLength: number;
  embroideryPrice: string;
  embroideryNoteAr: string;
  embroideryNoteEn: string;
  embroideryPrepDays: number;
  prepDays: number;
  seoTitleAr: string;
  seoTitleEn: string;
  seoDescAr: string;
  seoDescEn: string;
  keywords: string;
  images: Img[];
  specs: Spec[];
  variants: Variant[];
};

const section = "rounded-3xl border border-line bg-paper p-5 md:p-6";
const h2 = "mb-4 font-display text-lg";

export function ProductForm({ action, values, categories }: { action: FormAction; values: ProductFormValues; categories: { id: string; nameAr: string }[] }) {
  const [images, setImages] = useState<Img[]>(values.images);
  const [specs, setSpecs] = useState<Spec[]>(values.specs);
  const [variants, setVariants] = useState<Variant[]>(values.variants);
  const [embroidery, setEmbroidery] = useState(values.embroideryEnabled);
  const { upload, busy, error } = useImageUpload();
  const fileRef = useRef<HTMLInputElement>(null);

  const move = (i: number, d: -1 | 1) =>
    setImages((arr) => {
      const j = i + d;
      if (j < 0 || j >= arr.length) return arr;
      const next = [...arr];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <ActionForm action={action} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="specs" value={JSON.stringify(specs.filter((s) => s.labelAr && s.valueAr))} />
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />

      <section className={section}>
        <h2 className={h2}>الأساسيات</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="اسم المنتج بالعربية" name="nameAr" defaultValue={values.nameAr} required />
          <Field label="اسم المنتج بالإنجليزية" name="nameEn" defaultValue={values.nameEn} dir="ltr" />
          <Field label="رابط المنتج (slug)" name="slug" defaultValue={values.slug} dir="ltr" hint="يُنشأ تلقائياً من الاسم الإنجليزي إن تُرك فارغاً. حروف إنجليزية صغيرة وشرطات." />
          <Field label="رمز المنتج SKU" name="sku" defaultValue={values.sku} dir="ltr" required />
          <Field label="وصف مختصر بالعربية" name="shortAr" defaultValue={values.shortAr} textarea rows={2} />
          <Field label="وصف مختصر بالإنجليزية" name="shortEn" defaultValue={values.shortEn} textarea rows={2} dir="ltr" />
          <Field label="الوصف الكامل بالعربية" name="descriptionAr" defaultValue={values.descriptionAr} textarea rows={6} hint="اتركي سطراً فارغاً بين الفقرات." />
          <Field label="الوصف الكامل بالإنجليزية" name="descriptionEn" defaultValue={values.descriptionEn} textarea rows={6} dir="ltr" />
        </div>
      </section>

      <section className={section}>
        <h2 className={h2}>الصور</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li key={img.url} className="rounded-2xl border border-line p-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-blush/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="size-full object-cover" />
                {i === 0 && <span className="absolute start-2 top-2 rounded-full bg-plum-800 px-2 py-0.5 text-[0.7rem] text-paper">الرئيسية</span>}
              </div>
              <input value={img.altAr} onChange={(e) => setImages((a) => a.map((x, j) => (j === i ? { ...x, altAr: e.target.value } : x)))} placeholder="وصف الصورة (alt)" className="field mt-2 min-h-9 py-1 text-xs" aria-label="وصف الصورة بالعربية" />
              <input value={img.altEn} onChange={(e) => setImages((a) => a.map((x, j) => (j === i ? { ...x, altEn: e.target.value } : x)))} placeholder="Image alt (English)" dir="ltr" className="field mt-1 min-h-9 py-1 text-xs" aria-label="وصف الصورة بالإنجليزية" />
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="flex gap-1">
                  <button type="button" className="rounded-lg px-2 py-1 hover:bg-linen disabled:opacity-30" onClick={() => move(i, -1)} disabled={i === 0} aria-label="تقديم">
                    →
                  </button>
                  <button type="button" className="rounded-lg px-2 py-1 hover:bg-linen disabled:opacity-30" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="تأخير">
                    ←
                  </button>
                </span>
                <button type="button" className="text-[#b4424f] underline" onClick={() => setImages((a) => a.filter((_, j) => j !== i))}>
                  حذف
                </button>
              </div>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="grid aspect-[4/5] w-full place-items-center rounded-2xl border-2 border-dashed border-line text-sm text-muted hover:border-plum-500/50 hover:text-plum-700">
              {busy ? "جارٍ الرفع…" : "+ إضافة صور"}
            </button>
          </li>
        </ul>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={async (e) => {
            if (e.target.files?.length) {
              const urls = await upload(e.target.files);
              setImages((a) => [...a, ...urls.map((url) => ({ url, altAr: "", altEn: "" }))]);
            }
            e.target.value = "";
          }}
        />
        {error && <p className="mt-2 text-sm text-[#b4424f]">{error}</p>}
        <p className="mt-3 text-xs text-muted">تُضغط الصور تلقائياً إلى WebP. الصورة الأولى تظهر في القوائم. وصف الصورة يساعد محركات البحث وقارئات الشاشة.</p>
      </section>

      <section className={section}>
        <h2 className={h2}>السعر والمخزون</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="السعر (ر.س)" name="price" defaultValue={values.price} type="number" step="0.01" min={0} required dir="ltr" />
          <Field label="سعر التخفيض (ر.س)" name="salePrice" defaultValue={values.salePrice} type="number" step="0.01" min={0} dir="ltr" hint="اتركيه فارغاً إن لم يكن هناك تخفيض." />
          {variants.length === 0 ? (
            <Field label="الكمية المتوفرة" name="stock" defaultValue={values.stock} type="number" min={0} dir="ltr" />
          ) : (
            <p className="self-end pb-3 text-sm text-muted">الكمية تُدار لكل لون أو خيار أدناه.</p>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
          <Check label="ظاهر في المتجر" name="active" defaultChecked={values.active} />
          <Check label="منتج مميز (يظهر أولاً)" name="featured" defaultChecked={values.featured} />
          <Check label="وصل حديثاً" name="isNew" defaultChecked={values.isNew} />
        </div>
      </section>

      <section className={section}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg">الألوان والخيارات</h2>
          <button
            type="button"
            className="btn btn-outline min-h-9 px-4 text-xs"
            onClick={() => setVariants((v) => [...v, { nameAr: "", nameEn: "", colorHex: "", sku: "", priceDelta: "0", stock: "0", active: true }])}
          >
            + إضافة خيار
          </button>
        </div>
        {variants.length === 0 ? (
          <p className="text-sm text-muted">لا توجد خيارات. أضيفي خياراً إذا كان المنتج متوفراً بأكثر من لون أو مقاس.</p>
        ) : (
          <div className="space-y-3">
            {variants.map((v, i) => {
              const set = (patch: Partial<Variant>) => setVariants((arr) => arr.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              return (
                <div key={v.id ?? `n${i}`} className="grid items-end gap-2 rounded-2xl bg-linen p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_6rem_1fr_6rem_5rem_auto]">
                  <label className="text-xs text-muted">
                    الاسم بالعربية
                    <input value={v.nameAr} onChange={(e) => set({ nameAr: e.target.value })} className="field mt-1 min-h-10 py-1" required />
                  </label>
                  <label className="text-xs text-muted">
                    بالإنجليزية
                    <input value={v.nameEn} onChange={(e) => set({ nameEn: e.target.value })} className="field mt-1 min-h-10 py-1" dir="ltr" />
                  </label>
                  <label className="text-xs text-muted">
                    اللون
                    <input type="color" value={v.colorHex || "#ffffff"} onChange={(e) => set({ colorHex: e.target.value })} className="mt-1 block h-10 w-full cursor-pointer rounded-xl border border-line bg-paper" />
                  </label>
                  <label className="text-xs text-muted">
                    SKU
                    <input value={v.sku} onChange={(e) => set({ sku: e.target.value })} className="field mt-1 min-h-10 py-1" dir="ltr" required />
                  </label>
                  <label className="text-xs text-muted">
                    فرق السعر
                    <input type="number" step="0.01" value={v.priceDelta} onChange={(e) => set({ priceDelta: e.target.value })} className="field mt-1 min-h-10 py-1" dir="ltr" />
                  </label>
                  <label className="text-xs text-muted">
                    الكمية
                    <input type="number" min={0} value={v.stock} onChange={(e) => set({ stock: e.target.value })} className="field mt-1 min-h-10 py-1" dir="ltr" />
                  </label>
                  <div className="flex items-center gap-3 pb-2">
                    <label className="flex items-center gap-1 text-xs">
                      <input type="checkbox" checked={v.active} onChange={(e) => set({ active: e.target.checked })} className="accent-plum-800" />
                      مفعّل
                    </label>
                    {v.colorHex && (
                      <button type="button" className="text-xs text-muted underline" onClick={() => set({ colorHex: "" })}>
                        بلا لون
                      </button>
                    )}
                    <button type="button" className="text-xs text-[#b4424f] underline" onClick={() => setVariants((arr) => arr.filter((_, j) => j !== i))}>
                      حذف
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className={section}>
        <h2 className={h2}>التصنيفات</h2>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {categories.map((c) => (
            <label key={c.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="categoryIds" value={c.id} defaultChecked={values.categoryIds.includes(c.id)} className="size-4 accent-plum-800" />
              {c.nameAr}
            </label>
          ))}
        </div>
      </section>

      <section className={section}>
        <h2 className={h2}>تطريز الاسم والتجهيز</h2>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="embroideryEnabled" checked={embroidery} onChange={(e) => setEmbroidery(e.target.checked)} className="mt-1 size-4 accent-plum-800" />
          <span>
            <span className="text-sm">هذا المنتج يقبل تطريز الاسم</span>
            <span className="block text-xs text-muted">فعّليه فقط إذا كان التطريز ممكناً فعلاً على هذا المنتج.</span>
          </span>
        </label>
        <div className={`mt-4 grid gap-4 sm:grid-cols-3 ${embroidery ? "" : "hidden"}`}>
          <Field label="أقصى عدد أحرف" name="embroideryMaxLength" defaultValue={values.embroideryMaxLength} type="number" min={1} dir="ltr" />
          <Field label="سعر التطريز (ر.س)" name="embroideryPrice" defaultValue={values.embroideryPrice} type="number" step="0.01" min={0} dir="ltr" hint="0 = مجاني" />
          <Field label="أيام تجهيز الطلب المطرّز" name="embroideryPrepDays" defaultValue={values.embroideryPrepDays} type="number" min={0} dir="ltr" />
          <Field label="تعليمات التطريز بالعربية" name="embroideryNoteAr" defaultValue={values.embroideryNoteAr} textarea rows={2} className="sm:col-span-3" />
          <Field label="تعليمات التطريز بالإنجليزية" name="embroideryNoteEn" defaultValue={values.embroideryNoteEn} textarea rows={2} dir="ltr" className="sm:col-span-3" />
        </div>
        <div className="mt-4 max-w-xs">
          <Field label="أيام التجهيز العادية" name="prepDays" defaultValue={values.prepDays} type="number" min={0} dir="ltr" />
        </div>
      </section>

      <section className={section}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg">المواصفات</h2>
          <button type="button" className="btn btn-outline min-h-9 px-4 text-xs" onClick={() => setSpecs((s) => [...s, { labelAr: "", labelEn: "", valueAr: "", valueEn: "" }])}>
            + إضافة سطر
          </button>
        </div>
        <div className="space-y-2">
          {specs.map((s, i) => {
            const set = (patch: Partial<Spec>) => setSpecs((arr) => arr.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                <input value={s.labelAr} onChange={(e) => set({ labelAr: e.target.value })} placeholder="الخاصية (مثل: المقاس)" className="field min-h-10 py-1 text-sm" aria-label="الخاصية بالعربية" />
                <input value={s.valueAr} onChange={(e) => set({ valueAr: e.target.value })} placeholder="القيمة" className="field min-h-10 py-1 text-sm" aria-label="القيمة بالعربية" />
                <input value={s.labelEn} onChange={(e) => set({ labelEn: e.target.value })} placeholder="Label" dir="ltr" className="field min-h-10 py-1 text-sm" aria-label="الخاصية بالإنجليزية" />
                <input value={s.valueEn} onChange={(e) => set({ valueEn: e.target.value })} placeholder="Value" dir="ltr" className="field min-h-10 py-1 text-sm" aria-label="القيمة بالإنجليزية" />
                <button type="button" className="px-2 text-xs text-[#b4424f] underline" onClick={() => setSpecs((arr) => arr.filter((_, j) => j !== i))}>
                  حذف
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className={section}>
        <h2 className={h2}>محركات البحث (SEO)</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="عنوان الصفحة بالعربية" name="seoTitleAr" defaultValue={values.seoTitleAr} hint="حوالي ٦٠ حرفاً. يُستخدم اسم المنتج إن تُرك فارغاً." />
          <Field label="عنوان الصفحة بالإنجليزية" name="seoTitleEn" defaultValue={values.seoTitleEn} dir="ltr" />
          <Field label="الوصف لمحركات البحث بالعربية" name="seoDescAr" defaultValue={values.seoDescAr} textarea rows={2} hint="حوالي ١٥٥ حرفاً." />
          <Field label="الوصف لمحركات البحث بالإنجليزية" name="seoDescEn" defaultValue={values.seoDescEn} textarea rows={2} dir="ltr" />
          <Field label="الكلمات المفتاحية" name="keywords" defaultValue={values.keywords} hint="مفصولة بفواصل، مثل: سجادة صلاة بالاسم، هدايا إسلامية" className="md:col-span-2" />
        </div>
      </section>

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-linen/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <SubmitButton className="btn btn-primary min-w-48">{values.id ? "حفظ التغييرات" : "إضافة المنتج"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
