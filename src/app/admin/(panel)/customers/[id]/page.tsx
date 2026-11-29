import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { sar, dateAr, displayPhone } from "@/lib/format";
import { Card, PageHeader, StatusBadge, Table, abtnOutline } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "ملف العميلة" };

export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  await requirePage("customers");
  const c = await db.customer.findUnique({ where: { id: (await params).id }, include: { orders: { orderBy: { createdAt: "desc" }, include: { items: true } } } });
  if (!c) notFound();
  const valid = c.orders.filter((o) => o.status !== "CANCELLED");
  const spent = valid.reduce((a, o) => a + o.total, 0);
  const names = [...new Set(c.orders.flatMap((o) => o.items.map((i) => i.embroideryName).filter(Boolean)))];
  return (
    <>
      <PageHeader title={c.name} description={`عميلة منذ ${dateAr(c.createdAt)}`} back={{ href: "/admin/customers", label: "العملاء" }} actions={<a href={`https://wa.me/${c.phone}`} target="_blank" rel="noopener" className={abtnOutline}><Icon name="whatsapp" className="h-4 w-4 text-[#1f9e55]" /> واتساب</a>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><p className="text-xs text-ink-muted">عدد الطلبات</p><p className="mt-1 font-display text-3xl text-plum-900">{c.orders.length}</p></Card>
        <Card><p className="text-xs text-ink-muted">إجمالي الإنفاق</p><p className="mt-1 font-display text-3xl text-plum-900">{sar(spent)}</p></Card>
        <Card><p className="text-xs text-ink-muted">متوسط الطلب</p><p className="mt-1 font-display text-3xl text-plum-900">{sar(valid.length ? spent / valid.length : 0)}</p></Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="بيانات التواصل">
          <div className="space-y-1.5 text-sm"><p dir="ltr" className="text-right">{displayPhone(c.phone)}</p><p>{c.city}، حي {c.district}</p><p className="text-ink-soft">{c.address}</p></div>
          {names.length > 0 && <div className="mt-4 border-t border-sand-200 pt-4"><p className="text-xs text-ink-muted">أسماء طُرّزت لها سابقاً</p><p className="mt-1 text-sm text-plum-700">{names.join("، ")}</p></div>}
        </Card>
        <Card title="سجل الطلبات" pad={false} className="xl:col-span-2">
          <Table>
            <thead><tr><th>الطلب</th><th>التاريخ</th><th>القطع</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
            <tbody>{c.orders.map((o) => (
              <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="font-latin font-semibold text-plum-800" dir="ltr">{o.number}</Link></td><td className="text-xs">{dateAr(o.createdAt)}</td><td className="text-xs">{o.items.map((i) => i.productName).join("، ")}</td><td>{sar(o.total)}</td><td><StatusBadge status={o.status} /></td></tr>
            ))}</tbody>
          </Table>
        </Card>
      </div>
    </>
  );
}
