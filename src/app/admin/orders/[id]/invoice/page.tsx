import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { sar, dateAr, displayPhone } from "@/lib/format";
import { PrintButton } from "./PrintButton";

export const metadata = { title: "فاتورة", robots: { index: false } };

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  await requirePage("orders");
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!o) notFound();
  const s = await getSettings();
  return (
    <div className="min-h-screen bg-sand/50 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex max-w-[800px] justify-end px-4"><PrintButton /></div>
      <article className="mx-auto max-w-[800px] bg-white p-10 shadow-soft print:shadow-none">
        <header className="flex items-start justify-between border-b border-sand-200 pb-6">
          <div>
            <h1 className="font-display text-3xl text-plum-800">فاتورة</h1>
            <p className="mt-2 text-sm text-ink-soft">رقم الطلب: <b dir="ltr">{o.number}</b></p>
            <p className="text-sm text-ink-soft">التاريخ: {dateAr(o.createdAt)}</p>
            <p className="text-sm text-ink-soft">طريقة الدفع: الدفع عند الاستلام</p>
          </div>
          <div className="text-left">
            <Image src="/brand/lockup-plum.png" alt={s.storeName} width={360} height={333} className="mr-auto h-20 w-auto" />
            {s.whatsapp && <p className="mt-2 text-xs text-ink-muted" dir="ltr">{displayPhone(s.whatsapp)}</p>}
          </div>
        </header>
        <section className="mt-6 grid grid-cols-2 gap-6 text-sm">
          <div><p className="mb-1 text-xs text-ink-muted">إلى</p><p className="font-medium">{o.customerName}</p><p dir="ltr" className="text-right">{displayPhone(o.phone)}</p><p>{o.city}، حي {o.district}</p><p>{o.address}</p></div>
          {o.notes && <div><p className="mb-1 text-xs text-ink-muted">ملاحظات</p><p className="whitespace-pre-line">{o.notes}</p></div>}
        </section>
        <table className="mt-8 w-full text-sm">
          <thead><tr className="border-b-2 border-plum-800 text-right text-xs text-ink-muted"><th className="py-2">المنتج</th><th className="py-2">السعر</th><th className="py-2">الكمية</th><th className="py-2 text-left">الإجمالي</th></tr></thead>
          <tbody>
            {o.items.map((i) => (
              <tr key={i.id} className="border-b border-sand-200 align-top">
                <td className="py-3"><p className="font-medium">{i.productName}</p>{i.variantName && <p className="text-xs text-ink-muted">اللون: {i.variantName}</p>}{i.embroideryName && <p className="mt-1 inline-block rounded border border-plum-300 px-2 py-0.5 text-plum-800">تطريز: «{i.embroideryName}»</p>}</td>
                <td className="py-3">{sar(i.unitPrice + i.embroideryFee)}</td>
                <td className="py-3">{i.quantity}</td>
                <td className="py-3 text-left">{sar(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mr-auto mt-6 w-64 space-y-1.5 text-sm">
          <div className="flex justify-between"><dt>المجموع الفرعي</dt><dd>{sar(o.subtotal + o.embroideryFee)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between"><dt>الخصم</dt><dd>-{sar(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt>الشحن</dt><dd>{o.shippingFee ? sar(o.shippingFee) : "مجاني"}</dd></div>
          <div className="flex justify-between border-t-2 border-plum-800 pt-2 text-base font-semibold"><dt>المبلغ المستحق</dt><dd>{sar(o.total)}</dd></div>
        </dl>
        <footer className="mt-12 border-t border-sand-200 pt-6 text-center">
          <p className="font-display text-lg text-plum-700">{s.storyTitle}</p>
          <p className="mt-1 text-xs text-ink-muted">شكراً لثقتك بنا · Handmade with Love</p>
        </footer>
      </article>
    </div>
  );
}
