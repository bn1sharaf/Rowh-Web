import Link from "next/link";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/constants";
import { orderWhere, type OrderFilters } from "@/lib/orderQuery";
import { sar, dateAr, displayPhone } from "@/lib/format";
import { Card, Empty, PageHeader, Pager, StatusBadge, Table, abtnOutline, ainput } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "الطلبات" };
const PER = 25;

export default async function Orders({ searchParams }: { searchParams: Promise<OrderFilters> }) {
  await requirePage("orders");
  const f = await searchParams;
  const page = Math.max(1, Number(f.page) || 1);
  const where = orderWhere(f);
  const [orders, total, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { items: { select: { quantity: true, embroideryName: true } } } }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const qs = new URLSearchParams(Object.entries(f).filter(([k, v]) => v && k !== "page") as [string, string][]).toString();
  return (
    <>
      <PageHeader title="الطلبات" description={`${total} طلب`} actions={<a href={`/api/admin/orders/export?${qs}`} className={abtnOutline}><Icon name="download" className="h-4 w-4" /> تصدير CSV</a>} />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        <Link href="/admin/orders" className={`shrink-0 rounded-full px-4 py-1.5 text-sm ${!f.status ? "bg-plum-700 text-white" : "bg-white text-ink-soft ring-1 ring-sand-200"}`}>الكل</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s.key} href={`?status=${s.key}`} className={`shrink-0 rounded-full px-4 py-1.5 text-sm ${f.status === s.key ? "bg-plum-700 text-white" : "bg-white text-ink-soft ring-1 ring-sand-200"}`}>
            {s.label} <span className="opacity-60">{counts.find((c) => c.status === s.key)?._count ?? 0}</span>
          </Link>
        ))}
      </div>
      <Card pad={false}>
        <form className="flex flex-wrap items-end gap-2 border-b border-sand-200 p-4">
          {f.status && <input type="hidden" name="status" value={f.status} />}
          <input name="q" defaultValue={f.q} placeholder="رقم الطلب، اسم العميلة أو الجوال" className={`${ainput} max-w-xs`} />
          <label className="text-xs text-ink-muted">من<input type="date" name="from" defaultValue={f.from} className={`${ainput} mt-1 w-auto`} /></label>
          <label className="text-xs text-ink-muted">إلى<input type="date" name="to" defaultValue={f.to} className={`${ainput} mt-1 w-auto`} /></label>
          <button className={abtnOutline}>بحث</button>
          {(f.q || f.from || f.to) && <Link href={f.status ? `?status=${f.status}` : "?"} className="px-2 py-2.5 text-sm text-ink-muted underline">مسح</Link>}
        </form>
        {orders.length === 0 ? <Empty icon="receipt" title="لا توجد طلبات" body={f.q || f.status ? "جربي تغيير البحث أو الفلاتر." : "ستظهر الطلبات هنا فور وصولها من المتجر."} /> : (
          <Table>
            <thead><tr><th>الطلب</th><th>العميلة</th><th>المدينة</th><th>القطع</th><th>الإجمالي</th><th>الحالة</th><th>التاريخ</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="cursor-pointer">
                  <td><Link href={`/admin/orders/${o.id}`} className="font-latin text-base font-semibold text-plum-800 hover:underline" dir="ltr">{o.number}</Link></td>
                  <td><Link href={`/admin/orders/${o.id}`} className="block"><span className="block">{o.customerName}</span><span className="text-xs text-ink-muted" dir="ltr">{displayPhone(o.phone)}</span></Link></td>
                  <td>{o.city}</td>
                  <td>{o.items.reduce((a, i) => a + i.quantity, 0)}{o.items.some((i) => i.embroideryName) && <span className="mr-1.5 inline-flex items-center gap-0.5 rounded-full bg-plum-50 px-1.5 text-[11px] text-plum-700" title="يحتوي على تطريز"><Icon name="needle" className="h-3 w-3" /> تطريز</span>}</td>
                  <td>{sar(o.total)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="whitespace-nowrap text-xs text-ink-muted">{dateAr(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pager page={page} pages={Math.ceil(total / PER)} query={{ q: f.q, status: f.status, from: f.from, to: f.to }} />
      </Card>
    </>
  );
}
