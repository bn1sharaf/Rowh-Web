import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { dateFmt } from "@/components/admin/ui";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { can } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: { absolute: "فاتورة" }, robots: { index: false } };
const sar = (n: number) => formatPrice(n, "ar");

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (!can(admin.role, "orders.view")) redirect("/admin");
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();
  const s = await getSettings();
  return (
    <div dir="rtl" lang="ar" className="min-h-dvh bg-paper px-6 py-10 text-ink print:p-0">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex justify-end print:hidden">
          <PrintButton />
        </div>
        <header className="flex items-start justify-between border-b border-line pb-6">
          <div>
            <h1 className="font-display text-2xl">فاتورة طلب</h1>
            <p dir="ltr" className="mt-1 text-end font-medium">
              {order.number}
            </p>
            <p className="text-sm text-muted">{dateFmt(order.createdAt)}</p>
          </div>
          <Image src="/brand/logo-plum.png" alt="روح" width={1120} height={1012} className="h-16 w-auto" />
        </header>
        <section className="grid grid-cols-2 gap-6 py-6 text-sm leading-7">
          <div>
            <p className="text-muted">إلى</p>
            <p className="font-medium">{order.customerName}</p>
            <p dir="ltr" className="text-end">
              {order.phone}
            </p>
            <p>
              {order.city}، {order.district}
            </p>
            <p>{order.address}</p>
          </div>
          <div>
            <p className="text-muted">من</p>
            <p className="font-medium">{s.storeNameAr}</p>
            {s.whatsapp && (
              <p dir="ltr" className="text-end">
                +{s.whatsapp}
              </p>
            )}
            <p className="mt-2 text-muted">طريقة الدفع</p>
            <p>الدفع عند الاستلام</p>
          </div>
        </section>
        <table className="w-full text-sm [&_td]:py-2 [&_th]:py-2 [&_th]:text-start [&_th]:font-normal [&_th]:text-muted">
          <thead className="border-y border-line">
            <tr>
              <th>المنتج</th>
              <th>الكمية</th>
              <th>السعر</th>
              <th className="text-end">المجموع</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.id} className="border-b border-line align-top">
                <td>
                  {it.nameAr}
                  {it.variantNameAr && <span className="block text-muted">{it.variantNameAr}</span>}
                  {it.embroideryName && <span className="block">الاسم المطرّز: «{it.embroideryName}»</span>}
                </td>
                <td>{it.quantity}</td>
                <td>{sar(it.unitPrice + it.embroideryPrice)}</td>
                <td className="text-end">{sar(it.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="ms-auto mt-4 w-64 space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">المجموع الفرعي</dt>
            <dd>{sar(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted">الخصم</dt>
              <dd>− {sar(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted">الشحن</dt>
            <dd>{order.shippingFee ? sar(order.shippingFee) : "مجاني"}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 font-display text-lg">
            <dt>الإجمالي</dt>
            <dd>{sar(order.total)}</dd>
          </div>
        </dl>
        <p className="thread mt-12 text-center text-xl text-plum-800">من روح… إليك</p>
      </div>
    </div>
  );
}
