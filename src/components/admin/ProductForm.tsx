"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { slugify } from "@/lib/format";
import { saveProduct, type ProductPayload } from "@/app/admin/actions/products";
import { ImageUploader } from "./ImageUploader";
import { Submit } from "./forms";
import { Card, ainput, alabel, abtnOutline } from "./ui";

type Cat = { id: string; name: string };
const blank: ProductPayload = {
  name: "", slug: "", shortDescription: "", description: "", specs: [], price: 0, salePrice: null, sku: null, stock: 0, lowStockThreshold: 3,
  featured: false, active: true, isNew: true, embroideryEnabled: false, embroideryPrice: 0, embroideryMaxLength: 18, embroideryInstructions: "", prepDays: 2,
  seoTitle: null, seoDescription: null, keywords: null, categoryIds: [], images: [], variants: [],
};

export function ProductForm({ initial, categories, siteUrl }: { initial?: ProductPayload; categories: Cat[]; siteUrl: string }) {
  const [p, setP] = useState<ProductPayload>(initial ?? blank);
  const [state, action] = useActionState(saveProduct, null);
  const toast = useToast();
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!state) return;
    if (state.ok) { setDirty(false); toast({ title: state.message || "تم الحفظ" }); state.redirect ? router.push(state.redirect) : router.refresh(); }
    else toast({ title: "لم يتم الحفظ", body: state.error, tone: "error" });
  }, [state, toast, router]);
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = <K extends keyof ProductPayload>(k: K, v: ProductPayload[K]) => (setP((x) => ({ ...x, [k]: v })), setDirty(true));
  const numIn = (k: "price" | "stock" | "lowStockThreshold" | "embroideryPrice" | "embroideryMaxLength" | "prepDays") => ({ value: String(p[k]), onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, Number(e.target.value) || 0), type: "number", min: 0, step: k === "price" || k === "embroideryPrice" ? "0.01" : "1", className: ainput, dir: "ltr" as const });
  const slug = slugify(p.slug || p.name);
  const seoT = p.seoTitle || p.name;
  const seoD = p.seoDescription || p.shortDescription;

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-3">
      <input type="hidden" name="payload" value={JSON.stringify(p)} />
      <div className="space-y-6 xl:col-span-2">
        <Card title="المعلومات الأساسية">
          <div className="grid gap-4">
            <div><label className={alabel}>اسم المنتج *</label><input value={p.name} onChange={(e) => set("name", e.target.value)} required className={ainput} placeholder="مثال: سجادة صلاة «سنبلة» العاجية" /></div>
            <div><label className={alabel}>وصف مختصر (يظهر تحت الاسم)</label><input value={p.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className={ainput} maxLength={300} /></div>
            <div><label className={alabel}>الوصف الكامل</label><textarea value={p.description} onChange={(e) => set("description", e.target.value)} rows={7} className={ainput} /></div>
          </div>
        </Card>

        <Card title="الصور"><ImageUploader value={p.images} onChange={(v) => set("images", v)} /></Card>

        <Card title="السعر والمخزون">
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className={alabel}>السعر (ر.س) *</label><input {...numIn("price")} required /></div>
            <div><label className={alabel}>سعر الخصم (اختياري)</label><input type="number" min={0} step="0.01" dir="ltr" value={p.salePrice ?? ""} onChange={(e) => set("salePrice", e.target.value === "" ? null : Number(e.target.value))} className={ainput} /></div>
            <div><label className={alabel}>SKU</label><input value={p.sku ?? ""} onChange={(e) => set("sku", e.target.value || null)} dir="ltr" className={ainput} /></div>
            <div><label className={alabel}>الكمية المتوفرة {p.variants.length > 0 && <span className="text-ink-muted">(تُدار من الألوان)</span>}</label><input {...numIn("stock")} disabled={p.variants.length > 0} /></div>
            <div><label className={alabel}>تنبيه عند انخفاض المخزون إلى</label><input {...numIn("lowStockThreshold")} /></div>
            <div><label className={alabel}>أيام التجهيز</label><input {...numIn("prepDays")} /></div>
          </div>
        </Card>

        <Card title="الألوان والخيارات" actions={<button type="button" onClick={() => set("variants", [...p.variants, { name: "", colorHex: "#F4EFE6", priceDelta: 0, stock: 0, sku: null, active: true }])} className="text-sm text-plum-700">+ إضافة لون</button>}>
          {p.variants.length === 0 ? <p className="text-sm text-ink-muted">لا توجد ألوان. أضيفي لوناً إذا كان المنتج متوفراً بأكثر من لون، وسيُدار المخزون لكل لون على حدة.</p> : (
            <div className="space-y-3">
              {p.variants.map((v, i) => {
                const up = (patch: Partial<typeof v>) => set("variants", p.variants.map((x, k) => (k === i ? { ...x, ...patch } : x)));
                return (
                  <div key={i} className="grid grid-cols-2 items-end gap-3 rounded-xl border border-sand-200 p-3 sm:grid-cols-12">
                    <div className="sm:col-span-3"><label className={alabel}>اسم اللون</label><input value={v.name} onChange={(e) => up({ name: e.target.value })} className={ainput} placeholder="عاجي" /></div>
                    <div className="sm:col-span-2"><label className={alabel}>اللون</label><input type="color" value={v.colorHex ?? "#ffffff"} onChange={(e) => up({ colorHex: e.target.value })} className="h-[42px] w-full cursor-pointer rounded-xl border border-sand-300 bg-white p-1" /></div>
                    <div className="sm:col-span-2"><label className={alabel}>فرق السعر</label><input type="number" step="0.01" dir="ltr" value={v.priceDelta} onChange={(e) => up({ priceDelta: Number(e.target.value) || 0 })} className={ainput} /></div>
                    <div className="sm:col-span-2"><label className={alabel}>الكمية</label><input type="number" min={0} dir="ltr" value={v.stock} onChange={(e) => up({ stock: Math.max(0, Number(e.target.value) || 0) })} className={ainput} /></div>
                    <label className="flex items-center gap-2 pb-2.5 text-sm sm:col-span-2"><input type="checkbox" checked={v.active} onChange={(e) => up({ active: e.target.checked })} className="accent-plum-700" /> مفعّل</label>
                    <button type="button" onClick={() => set("variants", p.variants.filter((_, k) => k !== i))} className="pb-2.5 text-sm text-red-600 sm:col-span-1">حذف</button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card title="المواصفات" actions={<button type="button" onClick={() => set("specs", [...p.specs, { label: "", value: "" }])} className="text-sm text-plum-700">+ إضافة</button>}>
          {p.specs.length === 0 ? <p className="text-sm text-ink-muted">مثال: الخامة، المقاس، العناية.</p> : (
            <div className="space-y-2">
              {p.specs.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s.label} onChange={(e) => set("specs", p.specs.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} placeholder="البند" className={`${ainput} w-1/3`} />
                  <input value={s.value} onChange={(e) => set("specs", p.specs.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} placeholder="القيمة" className={ainput} />
                  <button type="button" onClick={() => set("specs", p.specs.filter((_, k) => k !== i))} className="px-2 text-red-600" aria-label="حذف"><Icon name="trash" className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="تحسين محركات البحث (SEO)">
          <div className="grid gap-4">
            <div><label className={alabel}>رابط المنتج</label><div className="flex items-center rounded-xl border border-sand-300 bg-sand/40 text-sm" dir="ltr"><span className="px-3 text-ink-muted">/product/</span><input value={p.slug} onChange={(e) => set("slug", e.target.value)} placeholder={slugify(p.name)} className="flex-1 rounded-r-xl border-0 bg-white px-3 py-2.5 focus:outline-none" /></div></div>
            <div><label className={alabel}>عنوان الصفحة <span className="text-ink-muted">({seoT.length}/60)</span></label><input value={p.seoTitle ?? ""} onChange={(e) => set("seoTitle", e.target.value || null)} placeholder={p.name} className={ainput} /></div>
            <div><label className={alabel}>الوصف التعريفي <span className="text-ink-muted">({seoD.length}/160)</span></label><textarea value={p.seoDescription ?? ""} onChange={(e) => set("seoDescription", e.target.value || null)} placeholder={p.shortDescription} rows={2} className={ainput} /></div>
            <div><label className={alabel}>كلمات مفتاحية (مفصولة بفاصلة)</label><input value={p.keywords ?? ""} onChange={(e) => set("keywords", e.target.value || null)} placeholder="سجادة صلاة بالاسم, هدايا إسلامية" className={ainput} /></div>
            <div className="rounded-xl border border-sand-200 bg-white p-4" aria-label="معاينة نتيجة البحث">
              <p className="text-xs text-ink-muted" dir="ltr">{siteUrl.replace(/^https?:\/\//, "")} › product › {slug}</p>
              <p className="mt-1 text-[17px] text-[#1a0dab]">{seoT.slice(0, 65)} | روح</p>
              <p className="mt-1 text-[13px] leading-6 text-[#4d5156]">{seoD.slice(0, 160) || "أضيفي وصفاً مختصراً ليظهر هنا."}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="النشر">
          <div className="space-y-3 text-sm">
            <Toggle label="ظاهر في المتجر" checked={p.active} onChange={(v) => set("active", v)} />
            <Toggle label="منتج مميز (يظهر أولاً)" checked={p.featured} onChange={(v) => set("featured", v)} />
            <Toggle label="يظهر في «وصل حديثاً»" checked={p.isNew} onChange={(v) => set("isNew", v)} />
          </div>
          <div className="mt-5 flex gap-2">
            <Submit className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-plum-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-plum-800 disabled:opacity-50">{initial ? "حفظ التعديلات" : "إضافة المنتج"}</Submit>
            <Link href="/admin/products" className={abtnOutline}>إلغاء</Link>
          </div>
          {dirty && <p className="mt-2 text-xs text-amber-700">لديك تعديلات غير محفوظة</p>}
        </Card>

        <Card title="التصنيفات">
          <div className="space-y-2">
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" checked={p.categoryIds.includes(c.id)} onChange={(e) => set("categoryIds", e.target.checked ? [...p.categoryIds, c.id] : p.categoryIds.filter((x) => x !== c.id))} className="h-4 w-4 accent-plum-700" />
                {c.name}
              </label>
            ))}
            {categories.length === 0 && <p className="text-sm text-ink-muted">لا توجد تصنيفات. <Link href="/admin/categories" className="text-plum-700">أضيفي تصنيفاً</Link></p>}
          </div>
        </Card>

        <Card title="التطريز بالاسم">
          <Toggle label="يدعم تطريز الاسم" checked={p.embroideryEnabled} onChange={(v) => set("embroideryEnabled", v)} />
          {p.embroideryEnabled && (
            <div className="mt-4 grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={alabel}>رسوم التطريز</label><input {...numIn("embroideryPrice")} /></div>
                <div><label className={alabel}>أقصى عدد أحرف</label><input {...numIn("embroideryMaxLength")} /></div>
              </div>
              <div><label className={alabel}>تعليمات للعميلة</label><textarea value={p.embroideryInstructions} onChange={(e) => set("embroideryInstructions", e.target.value)} rows={3} className={ainput} placeholder="مثال: يُطرّز الاسم بالخيط الذهبي أسفل النقشة" /></div>
              <p className="text-xs text-ink-muted">فعّليه فقط للمنتجات التي يمكن تطريزها فعلاً.</p>
            </div>
          )}
        </Card>
      </div>
    </form>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span>{label}</span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-plum-700" : "bg-sand-300"}`}>
        <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "right-[22px]" : "right-0.5"}`} />
      </span>
    </label>
  );
}
