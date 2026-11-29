"use client";
import { useState } from "react";
import { ActionForm, Submit } from "@/components/admin/forms";
import { abtnOutline, abtnPrimary, ainput, alabel } from "@/components/admin/ui";
import { ORDER_STATUSES } from "@/lib/constants";
import { addOrderNote, updateOrderCustomer, updateOrderStatus } from "@/app/admin/actions/orders";

export function StatusForm({ id, status }: { id: string; status: string }) {
  const [next, setNext] = useState(status);
  return (
    <ActionForm action={updateOrderStatus} className="space-y-3" confirm={next === "CANCELLED" ? "إلغاء الطلب سيعيد الكميات للمخزون. متابعة؟" : undefined}>
      <input type="hidden" name="id" value={id} />
      <select name="status" value={next} onChange={(e) => setNext(e.target.value)} className={ainput}>
        {ORDER_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
      </select>
      <input name="note" placeholder="ملاحظة على التحديث (اختياري)" className={ainput} />
      <Submit className={`${abtnPrimary} w-full`}>تحديث الحالة</Submit>
    </ActionForm>
  );
}

export function NoteForm({ id }: { id: string }) {
  return (
    <ActionForm action={addOrderNote} className="flex gap-2" resetOnSuccess>
      <input type="hidden" name="id" value={id} />
      <input name="body" placeholder="مثال: تم التأكيد مع العميلة، الاسم بالهمزة" className={ainput} />
      <Submit className={abtnOutline}>إضافة</Submit>
    </ActionForm>
  );
}

export function CustomerForm({ o }: { o: { id: string; customerName: string; phone: string; city: string; district: string; address: string } }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button onClick={() => setOpen(true)} className="mt-4 text-sm text-plum-700 underline underline-offset-4">تعديل البيانات</button>;
  return (
    <ActionForm action={updateOrderCustomer} className="mt-4 space-y-3 border-t border-sand-200 pt-4" onSuccess={() => setOpen(false)}>
      <input type="hidden" name="id" value={o.id} />
      <div><label className={alabel}>الاسم</label><input name="customerName" defaultValue={o.customerName} className={ainput} /></div>
      <div><label className={alabel}>الجوال</label><input name="phone" defaultValue={o.phone} dir="ltr" className={ainput} /></div>
      <div className="grid grid-cols-2 gap-2"><div><label className={alabel}>المدينة</label><input name="city" defaultValue={o.city} className={ainput} /></div><div><label className={alabel}>الحي</label><input name="district" defaultValue={o.district} className={ainput} /></div></div>
      <div><label className={alabel}>العنوان</label><textarea name="address" defaultValue={o.address} rows={2} className={ainput} /></div>
      <div className="flex gap-2"><Submit className={abtnPrimary}>حفظ</Submit><button type="button" onClick={() => setOpen(false)} className={abtnOutline}>إلغاء</button></div>
    </ActionForm>
  );
}
