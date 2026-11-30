import Link from "next/link";
import { notFound } from "next/navigation";
import { dateFmt, PageHeader, Panel, StatusPill, Table } from "@/components/admin/ui";
import { IconWhatsapp } from "@/components/icons";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePage("customers.view");
  const { id } = await params;
  const c = await prisma.customer.findUnique({ where: { id }, include: { orders: { orderBy: { createdAt: "desc" }, include: { items: { select: { quantity: true } } } } } });
  if (!c) notFound();
  const valid = c.orders.filter((o) => o.status !== "CANCELLED");
  const spent = valid.reduce((s, o) => s + o.total, 0);
  return (
    <>
      <PageHeader
        title={c.name}
        description={`عميلة منذ ${dateFmt(c.createdAt)}`}
        actions={
          <a href={`https://wa.me/${c.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp min-h-10 text-sm">
            <IconWhatsapp width={18} height={18} /> واتساب
          </a>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel>
          <p className="text-sm text-muted">إجمالي الإنفاق</p>
          <p className="mt-1 font-display text-2xl">{formatPrice(spent, "ar")}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">عدد الطلبات</p>
          <p className="mt-1 font-display text-2xl">{c.orders.length}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">التواصل والعنوان</p>
          <p dir="ltr" className="mt-1 text-end text-sm">
            {c.phone}
          </p>
          <p className="text-sm">
            {c.city}، {c.district}
          </p>
          <p className="text-sm text-muted">{c.address}</p>
        </Panel>
      </div>
      <h2 className="mb-4 mt-8 font-display text-xl">سجل الطلبات</h2>
      <Table>
        <thead>
          <tr>
            <th>الرقم</th>
            <th>التاريخ</th>
            <th>القطع</th>
            <th>الإجمالي</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>
          {c.orders.map((o) => (
            <tr key={o.id}>
              <td>
                <Link href={`/admin/orders/${o.id}`} dir="ltr" className="text-plum-700 hover:underline">
                  {o.number}
                </Link>
              </td>
              <td className="text-muted">{dateFmt(o.createdAt)}</td>
              <td>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
              <td>{formatPrice(o.total, "ar")}</td>
              <td>
                <StatusPill status={o.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
