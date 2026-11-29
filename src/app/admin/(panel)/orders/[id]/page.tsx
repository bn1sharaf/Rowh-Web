import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can, requirePage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { sar, dateAr, displayPhone } from "@/lib/format";
import { statusLabel } from "@/lib/constants";
import { Card, PageHeader, StatusBadge, abtnOutline } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { StatusForm, NoteForm, CustomerForm } from "./OrderForms";

export const metadata = { title: "تفاصيل الطلب" };

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePage("orders");
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, history: { orderBy: { createdAt: "desc" } }, internalNotes: { orderBy: { createdAt: "desc" } }, customer: { include: { _count: { select: { orders: true } } } } } });
  if (!o) notFound();
  const s = await getSettings();
  const emb = o.items.filter((i) => i.embroideryName);
  const msg = `مرحباً ${o.customerName} 🤍\nمعك ${s.storeName}، بخصوص طلبك رقم ${o.number} بقيمة ${sar(o.total)}.`;
  return (
    <>
      <PageHeader
        title={`طلب ${o.number}`}
        description={dateAr(o.createdAt)}
        back={{ href: "/admin/orders", label: "الطلبات" }}
        actions={<>
          <a href={`https://wa.me/${o.phone}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" className={abtnOutline}><Icon name="whatsapp" className="h-4 w-4 text-[#1f9e55]" /> مراسلة العميلة</a>
          <Link href={`/admin/orders/${o.id}/invoice`} target="_blank" className={abtnOutline}><Icon name="print" className="h-4 w-4" /> طباعة الفاتورة</Link>
        </>}
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {emb.length > 0 && (
            <div className="rounded-2xl border-2 border-dashed border-plum-300 bg-plum-50/60 p-5">
              <p className="flex items-center gap-2 text-sm font-medium text-plum-800"><Icon name="needle" className="h-5 w-5" /> أسماء التطريز في هذا الطلب</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {emb.map((i) => <li key={i.id} className="rounded-xl bg-white px-4 py-3"><span className="block font-display text-2xl text-plum-800">{i.embroideryName}</span><span className="text-xs text-ink-muted">{i.productName}{i.variantName && ` · ${i.variantName}`} · الكمية {i.quantity}</span></li>)}
              </ul>
            </div>
          )}
          <Card title="المنتجات" pad={false}>
            <ul className="divide-y divide-sand-200">
              {o.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 px-5 py-4 text-sm">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-sand">{i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}</div>
                  <div className="flex-1">
                    <p className="font-medium">{i.productName}</p>
                    {i.variantName && <p className="text-ink-muted">اللون: {i.variantName}</p>}
                    {i.embroideryName && <p className="text-plum-700">تطريز: «{i.embroideryName}»{i.embroideryFee > 0 && ` (+${sar(i.embroideryFee)})`}</p>}
                  </div>
                  <span className="text-ink-muted">{sar(i.unitPrice)} × {i.quantity}</span>
                  <span className="w-24 text-left font-medium">{sar(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-sand-200 px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-muted">المنتجات</dt><dd>{sar(o.subtotal)}</dd></div>
              {o.embroideryFee > 0 && <div className="flex justify-between"><dt className="text-ink-muted">التطريز</dt><dd>{sar(o.embroideryFee)}</dd></div>}
              {o.discount > 0 && <div className="flex justify-between"><dt className="text-ink-muted">الخصم {o.couponCode && `(${o.couponCode})`}</dt><dd>-{sar(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink-muted">الشحن</dt><dd>{o.shippingFee ? sar(o.shippingFee) : "مجاني"}</dd></div>
              <div className="flex justify-between pt-1 text-base font-medium"><dt>الإجمالي (عند الاستلام)</dt><dd className="text-plum-800">{sar(o.total)}</dd></div>
            </dl>
          </Card>
          {o.notes && <Card title="ملاحظات العميلة"><p className="whitespace-pre-line text-sm leading-7">{o.notes}</p></Card>}
          <Card title="ملاحظات داخلية">
            <NoteForm id={o.id} />
            <ul className="mt-4 space-y-3">
              {o.internalNotes.map((n) => <li key={n.id} className="rounded-xl bg-sand/60 px-4 py-3 text-sm"><p className="whitespace-pre-line">{n.body}</p><p className="mt-1 text-xs text-ink-muted">{n.by} · {dateAr(n.createdAt)}</p></li>)}
              {o.internalNotes.length === 0 && <li className="text-sm text-ink-muted">لا توجد ملاحظات. الملاحظات تظهر للفريق فقط.</li>}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="حالة الطلب" actions={<StatusBadge status={o.status} />}>
            <StatusForm id={o.id} status={o.status} />
            <ol className="mt-5 space-y-3 border-r-2 border-sand-200 pr-4">
              {o.history.map((h) => (
                <li key={h.id} className="relative text-sm">
                  <span className="absolute -right-[23px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-plum-400" />
                  <p className="font-medium">{statusLabel(h.status)}</p>
                  {h.note && <p className="text-ink-soft">{h.note}</p>}
                  <p className="text-xs text-ink-muted">{h.by} · {dateAr(h.createdAt)}</p>
                </li>
              ))}
            </ol>
          </Card>
          <Card title="بيانات التوصيل">
            <div className="space-y-1.5 text-sm">
              <p className="font-medium">{o.customerName}</p>
              <p dir="ltr" className="text-right">{displayPhone(o.phone)}</p>
              <p>{o.city}، حي {o.district}</p>
              <p className="text-ink-soft">{o.address}</p>
              {o.customer && <Link href={`/admin/customers/${o.customer.id}`} className="inline-block pt-2 text-plum-700">ملف العميلة ({o.customer._count.orders} طلب)</Link>}
            </div>
            {can(admin.role, "editCustomer") && <CustomerForm o={{ id: o.id, customerName: o.customerName, phone: displayPhone(o.phone), city: o.city, district: o.district, address: o.address }} />}
          </Card>
          <Card title="الدفع"><p className="flex items-center gap-2 text-sm"><Icon name="cash" className="h-5 w-5 text-plum-700" /> الدفع عند الاستلام</p></Card>
        </div>
      </div>
    </>
  );
}
