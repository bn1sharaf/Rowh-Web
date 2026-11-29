"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ActionForm, Submit } from "@/components/admin/forms";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Badge, Card, Empty, Table, abtnOutline, abtnPrimary, ainput, alabel } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { sar } from "@/lib/format";
import { deleteMarketing, saveBanner, saveCoupon, saveTestimonial } from "@/app/admin/actions/marketing";

function useDelete(kind: "coupon" | "banner" | "testimonial") {
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  return { pending, del: (id: string) => confirm("تأكيد الحذف؟") && start(async () => { const r = await deleteMarketing(kind, id); toast(r.ok ? { title: "تم الحذف" } : { title: "تعذر الحذف", body: r.error, tone: "error" }); router.refresh(); }) };
}

type Coupon = { id: string; code: string; type: string; value: number; minOrder: number; usageLimit: number | null; usedCount: number; expiresAt: string | null; active: boolean };
export function Coupons({ rows }: { rows: Coupon[] }) {
  const [edit, setEdit] = useState<Coupon | "new" | null>(null);
  const { del } = useDelete("coupon");
  const c = edit === "new" ? null : edit;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card pad={false} className="xl:col-span-2" title="أكواد الخصم" actions={<button onClick={() => setEdit("new")} className="text-sm text-plum-700">+ كود جديد</button>}>
        {rows.length === 0 ? <Empty icon="tag" title="لا توجد أكواد خصم" body="أنشئي كوداً لحملة رمضان أو للعميلات المميزات." /> : (
          <Table>
            <thead><tr><th>الكود</th><th>الخصم</th><th>الحد الأدنى</th><th>الاستخدام</th><th>ينتهي</th><th>الحالة</th><th></th></tr></thead>
            <tbody>{rows.map((r) => {
              const expired = r.expiresAt && r.expiresAt < today;
              return (
                <tr key={r.id}>
                  <td className="font-latin text-base font-semibold" dir="ltr">{r.code}</td>
                  <td>{r.type === "PERCENT" ? `${r.value}٪` : sar(r.value)}</td>
                  <td>{r.minOrder ? sar(r.minOrder) : "—"}</td>
                  <td>{r.usedCount}{r.usageLimit != null && ` / ${r.usageLimit}`}</td>
                  <td className="text-xs">{r.expiresAt ?? "بدون"}</td>
                  <td>{!r.active ? <Badge tone="gray">متوقف</Badge> : expired ? <Badge tone="red">منتهي</Badge> : <Badge tone="green">فعّال</Badge>}</td>
                  <td><div className="flex gap-1"><button onClick={() => setEdit(r)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-sand"><Icon name="edit" className="h-4 w-4" /></button><button onClick={() => del(r.id)} className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:text-red-600"><Icon name="trash" className="h-4 w-4" /></button></div></td>
                </tr>
              );
            })}</tbody>
          </Table>
        )}
      </Card>
      {edit && (
        <Card title={c ? `تعديل ${c.code}` : "كود جديد"}>
          <ActionForm key={c?.id ?? "new"} action={saveCoupon} className="space-y-3" onSuccess={() => setEdit(null)}>
            {c && <input type="hidden" name="id" value={c.id} />}
            <div><label className={alabel}>الكود</label><input name="code" defaultValue={c?.code} required dir="ltr" placeholder="RAMADAN10" className={`${ainput} uppercase`} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className={alabel}>النوع</label><select name="type" defaultValue={c?.type ?? "PERCENT"} className={ainput}><option value="PERCENT">نسبة ٪</option><option value="FIXED">مبلغ ثابت</option></select></div>
              <div><label className={alabel}>القيمة</label><input name="value" type="number" step="0.01" defaultValue={c?.value} required dir="ltr" className={ainput} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className={alabel}>الحد الأدنى للطلب</label><input name="minOrder" type="number" defaultValue={c?.minOrder || ""} dir="ltr" className={ainput} /></div>
              <div><label className={alabel}>عدد مرات الاستخدام</label><input name="usageLimit" type="number" defaultValue={c?.usageLimit ?? ""} placeholder="غير محدود" dir="ltr" className={ainput} /></div>
            </div>
            <div><label className={alabel}>تاريخ الانتهاء</label><input name="expiresAt" type="date" defaultValue={c?.expiresAt ?? ""} className={ainput} /></div>
            <label className="flex items-center gap-2 text-sm"><input name="active" type="checkbox" defaultChecked={c?.active ?? true} className="accent-plum-700" /> فعّال</label>
            <div className="flex gap-2"><Submit className={abtnPrimary}>حفظ</Submit><button type="button" onClick={() => setEdit(null)} className={abtnOutline}>إلغاء</button></div>
          </ActionForm>
        </Card>
      )}
    </div>
  );
}

type Banner = { id: string; title: string; subtitle: string; image: string | null; link: string; ctaLabel: string; active: boolean; sortOrder: number };
export function Banners({ rows }: { rows: Banner[] }) {
  const [edit, setEdit] = useState<Banner | "new" | null>(null);
  const { del } = useDelete("banner");
  const b = edit === "new" ? null : edit;
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card pad={false} className="xl:col-span-2" title="بانرات الصفحة الرئيسية" actions={<button onClick={() => setEdit("new")} className="text-sm text-plum-700">+ بانر جديد</button>}>
        {rows.length === 0 ? <Empty icon="image" title="لا توجد بانرات" body="البانرات تظهر في منتصف الصفحة الرئيسية (حتى اثنين)." /> : (
          <ul className="divide-y divide-sand-200">{rows.map((r) => (
            <li key={r.id} className="flex items-center gap-4 px-5 py-3">
              <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-plum-800">{r.image && <Image src={r.image} alt="" fill sizes="96px" className="object-cover" />}</div>
              <div className="flex-1"><p className="font-medium">{r.title}</p><p className="text-xs text-ink-muted" dir="ltr">{r.link}</p></div>
              {r.active ? <Badge tone="green">ظاهر</Badge> : <Badge tone="gray">مخفي</Badge>}
              <button onClick={() => setEdit(r)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-sand"><Icon name="edit" className="h-4 w-4" /></button>
              <button onClick={() => del(r.id)} className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:text-red-600"><Icon name="trash" className="h-4 w-4" /></button>
            </li>
          ))}</ul>
        )}
      </Card>
      {edit && <BannerForm key={b?.id ?? "new"} b={b} onDone={() => setEdit(null)} />}
    </div>
  );
}
function BannerForm({ b, onDone }: { b: Banner | null; onDone: () => void }) {
  const [img, setImg] = useState(b?.image ? [{ url: b.image, alt: "" }] : []);
  return (
    <Card title={b ? "تعديل البانر" : "بانر جديد"}>
      <ActionForm action={saveBanner} className="space-y-3" onSuccess={onDone}>
        {b && <input type="hidden" name="id" value={b.id} />}
        <input type="hidden" name="image" value={img[0]?.url ?? ""} />
        <div><label className={alabel}>العنوان</label><input name="title" defaultValue={b?.title} required className={ainput} /></div>
        <div><label className={alabel}>النص الفرعي</label><textarea name="subtitle" defaultValue={b?.subtitle} rows={2} className={ainput} /></div>
        <div><label className={alabel}>الصورة</label><ImageUploader value={img} onChange={setImg} multiple={false} withAlt={false} /></div>
        <div className="grid grid-cols-2 gap-2"><div><label className={alabel}>نص الزر</label><input name="ctaLabel" defaultValue={b?.ctaLabel ?? "تسوقي الآن"} className={ainput} /></div><div><label className={alabel}>الرابط</label><input name="link" defaultValue={b?.link ?? "/shop"} dir="ltr" className={ainput} /></div></div>
        <div className="grid grid-cols-2 gap-2"><div><label className={alabel}>الترتيب</label><input name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} className={ainput} /></div><label className="flex items-end gap-2 pb-3 text-sm"><input name="active" type="checkbox" defaultChecked={b?.active ?? true} className="accent-plum-700" /> ظاهر</label></div>
        <div className="flex gap-2"><Submit className={abtnPrimary}>حفظ</Submit><button type="button" onClick={onDone} className={abtnOutline}>إلغاء</button></div>
      </ActionForm>
    </Card>
  );
}

type T = { id: string; name: string; city: string; body: string; rating: number; active: boolean; sortOrder: number };
export function Testimonials({ rows }: { rows: T[] }) {
  const [edit, setEdit] = useState<T | "new" | null>(null);
  const { del } = useDelete("testimonial");
  const t = edit === "new" ? null : edit;
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card pad={false} className="xl:col-span-2" title="تقييمات العملاء" actions={<button onClick={() => setEdit("new")} className="text-sm text-plum-700">+ إضافة تقييم</button>}>
        <p className="border-b border-sand-200 bg-amber-50/60 px-5 py-3 text-xs leading-6 text-amber-900">أضيفي فقط تقييمات حقيقية وصلتك من عميلات (مثلاً من واتساب أو انستقرام)، وبموافقتهن. قسم التقييمات في الصفحة الرئيسية يظهر تلقائياً عند وجود تقييم واحد على الأقل.</p>
        {rows.length === 0 ? <Empty icon="star" title="لا توجد تقييمات بعد" /> : (
          <ul className="divide-y divide-sand-200">{rows.map((r) => (
            <li key={r.id} className="flex items-start gap-4 px-5 py-3">
              <div className="flex-1"><p className="text-sm">«{r.body}»</p><p className="mt-1 text-xs text-ink-muted">{r.name}{r.city && ` · ${r.city}`} · {"★".repeat(r.rating)}</p></div>
              {r.active ? <Badge tone="green">ظاهر</Badge> : <Badge tone="gray">مخفي</Badge>}
              <button onClick={() => setEdit(r)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-sand"><Icon name="edit" className="h-4 w-4" /></button>
              <button onClick={() => del(r.id)} className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:text-red-600"><Icon name="trash" className="h-4 w-4" /></button>
            </li>
          ))}</ul>
        )}
      </Card>
      {edit && (
        <Card title={t ? "تعديل التقييم" : "تقييم جديد"}>
          <ActionForm key={t?.id ?? "new"} action={saveTestimonial} className="space-y-3" onSuccess={() => setEdit(null)}>
            {t && <input type="hidden" name="id" value={t.id} />}
            <div className="grid grid-cols-2 gap-2"><div><label className={alabel}>الاسم</label><input name="name" defaultValue={t?.name} required className={ainput} /></div><div><label className={alabel}>المدينة</label><input name="city" defaultValue={t?.city} className={ainput} /></div></div>
            <div><label className={alabel}>نص التقييم</label><textarea name="body" defaultValue={t?.body} required rows={4} className={ainput} /></div>
            <div className="grid grid-cols-3 gap-2"><div><label className={alabel}>النجوم</label><select name="rating" defaultValue={t?.rating ?? 5} className={ainput}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}</select></div><div><label className={alabel}>الترتيب</label><input name="sortOrder" type="number" defaultValue={t?.sortOrder ?? 0} className={ainput} /></div><label className="flex items-end gap-2 pb-3 text-sm"><input name="active" type="checkbox" defaultChecked={t?.active ?? true} className="accent-plum-700" /> ظاهر</label></div>
            <div className="flex gap-2"><Submit className={abtnPrimary}>حفظ</Submit><button type="button" onClick={() => setEdit(null)} className={abtnOutline}>إلغاء</button></div>
          </ActionForm>
        </Card>
      )}
    </div>
  );
}
