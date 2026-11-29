"use client";
import { ActionForm, Submit } from "@/components/admin/forms";
import { adjustStock } from "@/app/admin/actions/inventory";

export function StockAdjust({ productId, variantId }: { productId: string; variantId: string | null }) {
  return (
    <ActionForm action={adjustStock} className="flex items-center gap-1.5" resetOnSuccess>
      <input type="hidden" name="productId" value={productId} />
      {variantId && <input type="hidden" name="variantId" value={variantId} />}
      <select name="mode" className="rounded-lg border border-sand-300 bg-white px-2 py-1.5 text-xs"><option value="add">إضافة/خصم</option><option value="set">ضبط إلى</option></select>
      <input name="qty" type="number" required placeholder="+5" dir="ltr" className="w-16 rounded-lg border border-sand-300 px-2 py-1.5 text-xs" />
      <input name="reason" placeholder="السبب" className="w-24 rounded-lg border border-sand-300 px-2 py-1.5 text-xs" />
      <Submit className="rounded-lg bg-plum-700 px-3 py-1.5 text-xs text-white disabled:opacity-50" pendingText="…">حفظ</Submit>
    </ActionForm>
  );
}
