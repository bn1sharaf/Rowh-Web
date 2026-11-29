import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addOrderNote, updateOrderCustomer, updateOrderStatus } from "@/app/admin/actions/orders";
import { ActionForm, Field, SubmitButton } from "@/components/admin/forms";
import { dateFmt, PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { IconWhatsapp } from "@/components/icons";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { ORDER_STATUSES, statusLabels } from "@/lib/order-status";
import { can } from "@/lib/permissions";

const sar = (n: number) => formatPrice(n, "ar");

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePage("orders.view");
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, history: { orderBy: { createdAt: "desc" } }, internalNotes: { orderBy: { createdAt: "desc" } }, customer: { select: { id: true, _count: { select: { orders: true } } } } },
  });
  if (!order) notFound();
  const embroidered = order.items.filter((i) => i.embroideryName);
  const waCustomer = `https://wa.me/${order.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`السلام عليكم ${order.customerName}، معك متجر روح بخصوص طلبك رقم ${order.number}.`)}`;

  return (
    <>
      <PageHeader
        title={`طلب ${order.number}`}
        description={dateFmt(order.createdAt)}
        actions={
          <>
            <Link href={`/admin/orders/${order.id}/invoice`} target="_blank" className="btn btn-outline min-h-10 text-sm">
              طباعة الفاتورة
            </Link>
            <a href={waCustomer} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp min-h-10 text-sm">
              <IconWhatsapp width={18} height={18} /> مراسلة العميلة
            </a>
          </>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <StatusPill status={order.status} />
        <span className="text-sm text-muted">الدفع عند الاستلام</span>
        {embroidered.length > 0 && <span className="rounded-full bg-blush px-3 py-0.5 text-xs text-plum-900">يحتوي على تطريز بالاسم</span>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="المنتجات">
            <ul className="divide-y divide-line">
              {order.items.map((it) => (
                <li key={it.id} className="flex gap-4 py-4 first:pt-0">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-blush">{it.image && <Image src={it.image} alt="" fill sizes="64px" className="object-cover" />}</div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{it.nameAr}</p>
                    {it.variantNameAr && <p className="text-muted">{it.variantNameAr}</p>}
                    <p className="text-muted" dir="ltr">
                      {it.sku}
                    </p>
                    {it.embroideryName && (
                      <p className="mt-2 inline-flex items-baseline gap-2 rounded-lg border border-plum-500/30 bg-plum-100/60 px-3 py-1.5">
                        <span className="text-xs text-muted">الاسم المطرّز:</span>
                        <span className="thread text-xl text-plum-800">{it.embroideryName}</span>
                      </p>
                    )}
                  </div>
                  <div className="text-end text-sm">
                    <p>
                      {it.quantity} × {sar(it.unitPrice + it.embroideryPrice)}
                    </p>
                    <p className="mt-1 font-medium">{sar(it.lineTotal)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">المجموع الفرعي</dt>
                <dd>{sar(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sage">
                  <dt>الخصم {order.couponCode && <span dir="ltr">({order.couponCode})</span>}</dt>
                  <dd>− {sar(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">الشحن</dt>
                <dd>{order.shippingFee ? sar(order.shippingFee) : "مجاني"}</dd>
              </div>
              <div className="flex justify-between font-display text-lg text-plum-900">
                <dt>الإجمالي</dt>
                <dd>{sar(order.total)}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="ملاحظات داخلية">
            <ActionForm action={addOrderNote} resetOnSuccess className="mb-4">
              <input type="hidden" name="id" value={order.id} />
              <textarea name="body" rows={2} className="field" placeholder="ملاحظة للفريق، لا تراها العميلة" aria-label="ملاحظة" />
              <SubmitButton className="btn btn-outline mt-2 min-h-10 text-sm">إضافة ملاحظة</SubmitButton>
            </ActionForm>
            {order.internalNotes.length ? (
              <ul className="space-y-3">
                {order.internalNotes.map((n) => (
                  <li key={n.id} className="rounded-2xl bg-linen px-4 py-3 text-sm">
                    <p className="whitespace-pre-line">{n.body}</p>
                    <p className="mt-1 text-xs text-muted">
                      {n.by} · {dateFmt(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">لا توجد ملاحظات.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          {can(admin.role, "orders.update") && (
            <Panel title="تغيير الحالة">
              <ActionForm key={order.status} action={updateOrderStatus} className="space-y-3">
                <input type="hidden" name="id" value={order.id} />
                <select name="status" defaultValue={order.status} className="field" aria-label="الحالة">
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {statusLabels[s].ar}
                    </option>
                  ))}
                </select>
                <input name="note" className="field" placeholder="ملاحظة على التغيير (اختياري)" aria-label="ملاحظة" />
                <p className="text-xs text-muted">عند الإلغاء تعود الكميات إلى المخزون تلقائياً.</p>
                <SubmitButton className="btn btn-primary w-full min-h-11 text-sm">حفظ الحالة</SubmitButton>
              </ActionForm>
            </Panel>
          )}

          <Panel title="العميلة">
            <div className="space-y-1 text-sm leading-7">
              <p className="font-medium">{order.customerName}</p>
              <p dir="ltr" className="text-end">
                {order.phone}
              </p>
              <p>
                {order.city}، {order.district}
              </p>
              <p>{order.address}</p>
              {order.notes && <p className="mt-2 rounded-xl bg-[#f3e4c9]/60 px-3 py-2">ملاحظة العميلة: {order.notes}</p>}
              {order.customer && (
                <Link href={`/admin/customers/${order.customer.id}`} className="mt-2 inline-block text-plum-700 underline underline-offset-4">
                  ملف العميلة ({order.customer._count.orders} طلب)
                </Link>
              )}
            </div>
            {can(admin.role, "orders.editCustomer") && (
              <details className="mt-4 border-t border-line pt-4">
                <summary className="cursor-pointer text-sm text-plum-700">تعديل بيانات التوصيل</summary>
                <ActionForm action={updateOrderCustomer} className="mt-4 space-y-3">
                  <input type="hidden" name="id" value={order.id} />
                  <Field label="الاسم" name="customerName" defaultValue={order.customerName} required />
                  <Field label="الجوال" name="phone" defaultValue={order.phone} dir="ltr" required />
                  <Field label="المدينة" name="city" defaultValue={order.city} required />
                  <Field label="الحي" name="district" defaultValue={order.district} />
                  <Field label="العنوان" name="address" defaultValue={order.address} required />
                  <Field label="ملاحظات العميلة" name="notes" defaultValue={order.notes} textarea rows={2} />
                  <SubmitButton className="btn btn-outline w-full min-h-10 text-sm">حفظ البيانات</SubmitButton>
                </ActionForm>
              </details>
            )}
          </Panel>

          <Panel title="سجل الطلب">
            <ol className="space-y-3 text-sm">
              {order.history.map((h) => (
                <li key={h.id} className="border-s-2 border-plum-100 ps-3">
                  <StatusPill status={h.status} />
                  {h.note && <p className="mt-1">{h.note}</p>}
                  <p className="mt-0.5 text-xs text-muted">
                    {h.by === "system" ? "المتجر" : h.by} · {dateFmt(h.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
