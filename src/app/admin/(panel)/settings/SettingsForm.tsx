"use client";
import { useState } from "react";
import { ActionForm, Submit } from "@/components/admin/forms";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Card, abtnPrimary, ainput, alabel } from "@/components/admin/ui";
import { displayPhone } from "@/lib/format";
import type { Settings } from "@/lib/settings";
import { saveSettings } from "@/app/admin/actions/settings";

const TABS = [["store", "المتجر"], ["contact", "التواصل"], ["home", "الصفحة الرئيسية"], ["shipping", "الشحن"], ["policies", "السياسات"], ["seo", "SEO"]] as const;

export function SettingsForm({ s }: { s: Settings }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("store");
  const [logo, setLogo] = useState([{ url: s.logo, alt: "" }]);
  const F = ({ k, label, area, ltr, hint, rows = 3 }: { k: keyof Settings; label: string; area?: boolean; ltr?: boolean; hint?: string; rows?: number }) => (
    <div>
      <label className={alabel} htmlFor={k}>{label}</label>
      {area ? <textarea id={k} name={k} defaultValue={s[k]} rows={rows} className={ainput} /> : <input id={k} name={k} defaultValue={k === "whatsapp" || k === "phone" ? (s[k] ? displayPhone(s[k]) : "") : s[k]} dir={ltr ? "ltr" : undefined} className={`${ainput} ${ltr ? "text-right" : ""}`} />}
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
  const show = (t: string) => (tab === t ? "" : "hidden");
  return (
    <ActionForm action={saveSettings}>
      <div className="no-scrollbar mb-6 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-sand-200 sm:inline-flex">
        {TABS.map(([k, l]) => <button type="button" key={k} onClick={() => setTab(k)} className={`shrink-0 rounded-lg px-4 py-2 text-sm ${tab === k ? "bg-plum-700 text-white" : "text-ink-soft hover:bg-sand"}`}>{l}</button>)}
      </div>
      <div className="max-w-3xl space-y-6">
        <div className={show("store")}><Card title="هوية المتجر"><div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2"><F k="storeName" label="اسم المتجر" /><F k="storeNameEn" label="الاسم بالإنجليزية" ltr /></div>
          <F k="tagline" label="الشعار النصي" />
          <div><label className={alabel}>الشعار (يظهر في الفاتورة)</label><input type="hidden" name="logo" value={logo[0]?.url ?? ""} /><ImageUploader value={logo} onChange={setLogo} multiple={false} withAlt={false} /></div>
          <div className="rounded-xl border border-sand-200 p-4">
            <input type="hidden" name="announcementActiveFlag" value="1" />
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="announcementActive" defaultChecked={s.announcementActive === "true"} className="accent-plum-700" /> إظهار شريط الإعلان أعلى الموقع</label>
            <div className="mt-3"><F k="announcement" label="نص الإعلان" /></div>
          </div>
        </div></Card></div>

        <div className={show("contact")}><Card title="التواصل والشبكات"><div className="grid gap-4 sm:grid-cols-2">
          <F k="whatsapp" label="رقم واتساب لاستقبال الطلبات" ltr hint="تصل رسائل تأكيد الطلبات إلى هذا الرقم" />
          <F k="phone" label="رقم التواصل" ltr />
          <F k="email" label="البريد الإلكتروني" ltr />
          <F k="instagram" label="رابط انستقرام" ltr />
          <F k="tiktok" label="رابط تيك توك" ltr />
          <F k="snapchat" label="رابط سناب شات" ltr />
          <F k="x" label="رابط X" ltr />
        </div></Card></div>

        <div className={show("home")}><Card title="الواجهة الرئيسية"><div className="grid gap-4">
          <F k="heroEyebrow" label="النص الصغير فوق العنوان" ltr />
          <F k="heroTitle" label="العنوان الرئيسي" area rows={2} hint="السطر الثاني يظهر بلون أفتح" />
          <F k="heroSubtitle" label="النص التعريفي" area />
          <div className="grid gap-4 sm:grid-cols-2"><F k="heroCta" label="نص الزر" /><F k="heroCtaLink" label="رابط الزر" ltr /></div>
          <F k="storyTitle" label="عنوان بطاقة القصة" />
          <F k="storyBody" label="نص بطاقة القصة" area rows={4} />
        </div></Card></div>

        <div className={show("shipping")}><Card title="الشحن والتوصيل"><div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2"><F k="shippingFee" label="رسوم الشحن (ر.س)" ltr /><F k="freeShippingThreshold" label="شحن مجاني للطلبات من (ر.س)" ltr hint="اكتبي 0 لإيقاف الشحن المجاني" /></div>
          <F k="deliveryInfo" label="معلومات مدة التوصيل" area />
        </div></Card></div>

        <div className={show("policies")}><Card title="الصفحات والسياسات"><div className="grid gap-4">
          <F k="aboutPage" label="عن روح" area rows={6} />
          <F k="shippingPolicy" label="الشحن والتوصيل" area rows={6} />
          <F k="returnPolicy" label="الاستبدال والاسترجاع" area rows={6} />
          <F k="privacyPolicy" label="سياسة الخصوصية" area rows={6} />
          <F k="termsPolicy" label="الشروط والأحكام" area rows={6} />
        </div></Card></div>

        <div className={show("seo")}><Card title="SEO الافتراضي للموقع"><div className="grid gap-4">
          <F k="seoTitle" label="عنوان الموقع في نتائج البحث" />
          <F k="seoDescription" label="الوصف التعريفي" area />
        </div></Card></div>

        <div className="sticky bottom-4 flex justify-end"><Submit className={`${abtnPrimary} px-8 shadow-lift`}>حفظ الإعدادات</Submit></div>
      </div>
    </ActionForm>
  );
}
