import { deleteBanner, deleteCoupon, deleteTestimonial, saveBanner, saveCoupon, saveTestimonial } from "@/app/admin/actions/marketing";
import { ActionForm, Check, Field, SubmitButton } from "@/components/admin/forms";
import { SingleImageField } from "@/components/admin/image-upload";
import { dayFmt, PageHeader, Panel } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";

type Coupon = Awaited<ReturnType<typeof prisma.coupon.findMany>>[number];
type Banner = Awaited<ReturnType<typeof prisma.banner.findMany>>[number];
type Review = Awaited<ReturnType<typeof prisma.testimonial.findMany>>[number];

const ymd = (d: Date | null) => (d ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d) : "");

function CouponFields({ c }: { c?: Coupon }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="الكود" name="code" defaultValue={c?.code} dir="ltr" required />
      <div>
        <label className="mb-1.5 block text-sm text-muted" htmlFor={`type-${c?.id ?? "new"}`}>
          نوع الخصم
        </label>
        <select id={`type-${c?.id ?? "new"}`} name="type" defaultValue={c?.type ?? "PERCENT"} className="field">
          <option value="PERCENT">نسبة مئوية ٪</option>
          <option value="FIXED">مبلغ ثابت (ر.س)</option>
        </select>
      </div>
      <Field label="القيمة" name="value" defaultValue={c ? (c.type === "FIXED" ? c.value / 100 : c.value) : ""} type="number" step="0.01" min={0} dir="ltr" required />
      <Field label="أقل قيمة للطلب (ر.س)" name="minOrder" defaultValue={c ? c.minOrder / 100 : 0} type="number" step="0.01" min={0} dir="ltr" />
      <Field label="ينتهي في" name="expiresAt" defaultValue={ymd(c?.expiresAt ?? null)} type="date" dir="ltr" />
      <Field label="حد الاستخدام" name="usageLimit" defaultValue={c?.usageLimit ?? ""} type="number" min={1} dir="ltr" hint="فارغ = بلا حد" />
      <Check label="مفعّل" name="active" defaultChecked={c?.active ?? true} />
    </div>
  );
}

function BannerFields({ b }: { b?: Banner }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {b && <input type="hidden" name="id" value={b.id} />}
      <Field label="العنوان بالعربية" name="titleAr" defaultValue={b?.titleAr} required />
      <Field label="العنوان بالإنجليزية" name="titleEn" defaultValue={b?.titleEn} dir="ltr" />
      <Field label="نص فرعي بالعربية" name="subtitleAr" defaultValue={b?.subtitleAr} />
      <Field label="نص فرعي بالإنجليزية" name="subtitleEn" defaultValue={b?.subtitleEn} dir="ltr" />
      <Field label="نص الزر بالعربية" name="ctaAr" defaultValue={b?.ctaAr ?? "تسوّقي الآن"} />
      <Field label="نص الزر بالإنجليزية" name="ctaEn" defaultValue={b?.ctaEn ?? "Shop now"} dir="ltr" />
      <Field label="الرابط" name="link" defaultValue={b?.link ?? "/shop"} dir="ltr" hint="صفحة داخل المتجر مثل /c/prayer-gifts" />
      <Field label="الترتيب" name="sortOrder" defaultValue={b?.sortOrder ?? 0} type="number" dir="ltr" />
      <SingleImageField name="image" defaultValue={b?.image} label="صورة الخلفية" />
      <div className="self-center">
        <Check label="ظاهر في الرئيسية" name="active" defaultChecked={b?.active ?? true} />
      </div>
    </div>
  );
}

function ReviewFields({ r }: { r?: Review }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {r && <input type="hidden" name="id" value={r.id} />}
      <Field label="اسم العميلة" name="name" defaultValue={r?.name} required />
      <Field label="المدينة" name="city" defaultValue={r?.city} />
      <Field label="التقييم (١ إلى ٥)" name="rating" defaultValue={r?.rating ?? 5} type="number" min={1} dir="ltr" />
      <Field label="نص التقييم" name="body" defaultValue={r?.body} textarea rows={2} required className="sm:col-span-3" />
      <Field label="الترتيب" name="sortOrder" defaultValue={r?.sortOrder ?? 0} type="number" dir="ltr" />
      <div className="self-center">
        <Check label="ظاهر في الرئيسية" name="active" defaultChecked={r?.active ?? true} />
      </div>
    </div>
  );
}

function Item({ summary, children, del }: { summary: React.ReactNode; children: React.ReactNode; del: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm">
        {summary}
        <span className="text-plum-700 group-open:hidden">تعديل</span>
      </summary>
      <div className="border-t border-line p-4">
        {children}
        <div className="mt-2">{del}</div>
      </div>
    </details>
  );
}

export default async function MarketingPage() {
  await requirePage("marketing.manage");
  const [coupons, banners, reviews] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <>
      <PageHeader title="التسويق" description="أكواد الخصم، بانرات الصفحة الرئيسية، وتقييمات العملاء" />

      <Panel title="أكواد الخصم">
        <div className="space-y-2">
          {coupons.map((c) => (
            <Item
              key={c.id}
              summary={
                <span className="flex flex-wrap items-center gap-3">
                  <span dir="ltr" className="font-medium">
                    {c.code}
                  </span>
                  <span className="text-muted">{c.type === "PERCENT" ? `${c.value}٪` : formatPrice(c.value, "ar")}</span>
                  <span className="text-xs text-muted">
                    استُخدم {c.usedCount}
                    {c.usageLimit ? ` من ${c.usageLimit}` : ""} مرة
                  </span>
                  {c.expiresAt && <span className="text-xs text-muted">ينتهي {dayFmt(c.expiresAt)}</span>}
                  {!c.active && <span className="rounded-full bg-line px-2 text-xs">متوقف</span>}
                </span>
              }
              del={
                <ActionForm action={deleteCoupon} confirm={`حذف الكود ${c.code}؟`}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className="text-sm text-[#b4424f] underline">حذف الكود</button>
                </ActionForm>
              }
            >
              <ActionForm action={saveCoupon}>
                <CouponFields c={c} />
                <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">حفظ</SubmitButton>
              </ActionForm>
            </Item>
          ))}
        </div>
        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-plum-700">+ كود خصم جديد</summary>
          <ActionForm action={saveCoupon} resetOnSuccess className="mt-4">
            <CouponFields />
            <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">إضافة الكود</SubmitButton>
          </ActionForm>
        </details>
      </Panel>

      <Panel title="بانرات الصفحة الرئيسية" className="mt-6">
        <p className="mb-4 text-sm text-muted">يظهر أول بانرين مفعّلين بعد قسم «أطقم جاهزة للإهداء».</p>
        <div className="space-y-2">
          {banners.map((b) => (
            <Item
              key={b.id}
              summary={
                <span>
                  {b.titleAr} <span className="text-xs text-muted">{b.active ? "· ظاهر" : "· مخفي"}</span>
                </span>
              }
              del={
                <ActionForm action={deleteBanner} confirm="حذف البانر؟">
                  <input type="hidden" name="id" value={b.id} />
                  <button className="text-sm text-[#b4424f] underline">حذف البانر</button>
                </ActionForm>
              }
            >
              <ActionForm action={saveBanner}>
                <BannerFields b={b} />
                <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">حفظ</SubmitButton>
              </ActionForm>
            </Item>
          ))}
        </div>
        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-plum-700">+ بانر جديد</summary>
          <ActionForm action={saveBanner} resetOnSuccess className="mt-4">
            <BannerFields />
            <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">إضافة البانر</SubmitButton>
          </ActionForm>
        </details>
      </Panel>

      <Panel title="تقييمات العملاء" className="mt-6">
        <p className="mb-4 text-sm text-muted">أضيفي تقييمات حقيقية فقط. قسم التقييمات في الرئيسية لا يظهر إلا عند وجود تقييم مفعّل.</p>
        <div className="space-y-2">
          {reviews.map((r) => (
            <Item
              key={r.id}
              summary={
                <span>
                  {r.name} <span className="text-gold">{"★".repeat(r.rating)}</span> <span className="text-xs text-muted">{r.active ? "" : "· مخفي"}</span>
                </span>
              }
              del={
                <ActionForm action={deleteTestimonial} confirm="حذف التقييم؟">
                  <input type="hidden" name="id" value={r.id} />
                  <button className="text-sm text-[#b4424f] underline">حذف التقييم</button>
                </ActionForm>
              }
            >
              <ActionForm action={saveTestimonial}>
                <ReviewFields r={r} />
                <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">حفظ</SubmitButton>
              </ActionForm>
            </Item>
          ))}
        </div>
        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-plum-700">+ تقييم جديد</summary>
          <ActionForm action={saveTestimonial} resetOnSuccess className="mt-4">
            <ReviewFields />
            <SubmitButton className="btn btn-primary mt-4 min-h-10 text-sm">إضافة التقييم</SubmitButton>
          </ActionForm>
        </details>
      </Panel>
    </>
  );
}
