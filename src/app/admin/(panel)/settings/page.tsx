import { saveSettings } from "@/app/admin/actions/settings";
import { ActionForm, Field, SubmitButton } from "@/components/admin/forms";
import { SingleImageField } from "@/components/admin/image-upload";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSettings, lowStockThreshold } from "@/lib/settings";

export default async function SettingsPage() {
  await requirePage("settings.manage");
  const [s, low, policyRows] = await Promise.all([getSettings(), lowStockThreshold(), prisma.setting.findMany({ where: { key: { startsWith: "policy_" } } })]);
  const policy = Object.fromEntries(policyRows.map((r) => [r.key, r.value]));
  return (
    <>
      <PageHeader title="إعدادات المتجر" description="تظهر التغييرات في المتجر فور الحفظ." />
      <ActionForm action={saveSettings} className="space-y-6">
        <Panel title="المتجر والتواصل">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="اسم المتجر بالعربية" name="storeNameAr" defaultValue={s.storeNameAr} required />
            <Field label="اسم المتجر بالإنجليزية" name="storeNameEn" defaultValue={s.storeNameEn} dir="ltr" />
            <Field label="رقم واتساب لاستقبال الطلبات" name="whatsapp" defaultValue={s.whatsapp} dir="ltr" hint="بالصيغة الدولية بدون +، مثل 966510944261" />
            <Field label="البريد الإلكتروني للتواصل" name="contactEmail" defaultValue={s.contactEmail} type="email" dir="ltr" />
            <Field label="حساب إنستغرام" name="instagram" defaultValue={s.instagram} dir="ltr" hint="اسم الحساب فقط" />
            <Field label="حساب تيك توك" name="tiktok" defaultValue={s.tiktok} dir="ltr" />
            <SingleImageField name="logoUrl" defaultValue={s.logoUrl} label="شعار مخصص لرأس الصفحة (اختياري، يُفضّل PNG بخلفية شفافة)" />
          </div>
        </Panel>

        <Panel title="الصفحة الرئيسية">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="شريط الإعلان بالعربية" name="announcementAr" defaultValue={s.announcementAr} hint="افصلي بين الرسائل بالرمز ·" />
            <Field label="شريط الإعلان بالإنجليزية" name="announcementEn" defaultValue={s.announcementEn} dir="ltr" />
            <Field label="عنوان الواجهة بالعربية" name="heroTitleAr" defaultValue={s.heroTitleAr} hint="اتركيه فارغاً لاستخدام النص الافتراضي." />
            <Field label="عنوان الواجهة بالإنجليزية" name="heroTitleEn" defaultValue={s.heroTitleEn} dir="ltr" />
            <Field label="نص الواجهة بالعربية" name="heroBodyAr" defaultValue={s.heroBodyAr} textarea rows={2} />
            <Field label="نص الواجهة بالإنجليزية" name="heroBodyEn" defaultValue={s.heroBodyEn} textarea rows={2} dir="ltr" />
          </div>
        </Panel>

        <Panel title="الشحن والمخزون">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="رسوم الشحن (ر.س)" name="shippingFee" defaultValue={s.shippingFee / 100} type="number" step="0.01" min={0} dir="ltr" />
            <Field label="شحن مجاني للطلبات من (ر.س)" name="freeShippingThreshold" defaultValue={s.freeShippingThreshold / 100} type="number" step="0.01" min={0} dir="ltr" hint="0 = لا يوجد شحن مجاني" />
            <Field label="تنبيه المخزون المنخفض عند" name="lowStockThreshold" defaultValue={low} type="number" min={0} dir="ltr" />
            <Field label="معلومات التوصيل بالعربية" name="deliveryInfoAr" defaultValue={s.deliveryInfoAr} textarea rows={2} className="md:col-span-3" />
            <Field label="معلومات التوصيل بالإنجليزية" name="deliveryInfoEn" defaultValue={s.deliveryInfoEn} textarea rows={2} dir="ltr" className="md:col-span-3" />
          </div>
        </Panel>

        <Panel title="السياسات">
          <p className="mb-4 text-sm text-muted">اتركي الحقل فارغاً لعرض النص الافتراضي. اتركي سطراً فارغاً بين الفقرات.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["shipping", "الشحن والتوصيل"],
              ["returns", "الاستبدال والاسترجاع"],
              ["privacy", "سياسة الخصوصية"],
              ["terms", "الشروط والأحكام"],
            ].map(([k, label]) => (
              <div key={k} className="contents">
                <Field label={`${label} (عربي)`} name={`policy_${k}_ar`} defaultValue={policy[`policy_${k}_ar`]} textarea rows={5} />
                <Field label={`${label} (إنجليزي)`} name={`policy_${k}_en`} defaultValue={policy[`policy_${k}_en`]} textarea rows={5} dir="ltr" />
              </div>
            ))}
          </div>
        </Panel>

        <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-linen/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
          <SubmitButton className="btn btn-primary min-w-48">حفظ الإعدادات</SubmitButton>
        </div>
      </ActionForm>
    </>
  );
}
