import Link from "next/link";
import { dateFmt, Empty, PageHeader, StatusPill, Table } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { ORDER_STATUSES, statusLabels } from "@/lib/order-status";
import { orderWhere } from "@/lib/order-query";
import { can } from "@/lib/permissions";

const PAGE = 25;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await requirePage("orders.view");
  const sp = await searchParams;
  const filters = { q: sp.q, status: sp.status, from: sp.from, to: sp.to };
  const page = Math.max(1, Number(sp.page) || 1);
  const where = orderWhere(filters);
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { items: { select: { embroideryName: true, quantity: true } } } }),
    prisma.order.count({ where }),
  ]);
  const qs = (extra: Record<string, string | number>) => {
    const p = new URLSearchParams(Object.entries({ ...filters, ...extra }).filter(([, v]) => v !== undefined && v !== "") as [string, string][]);
    return p.size ? `?${p}` : "";
  };
  const pages = Math.ceil(total / PAGE);

  return (
    <>
      <PageHeader
        title="الطلبات"
        description={`${total} طلب`}
        actions={
          can(admin.role, "orders.export") ? (
            <a href={`/api/admin/orders/export${qs({})}`} className="btn btn-outline min-h-10 text-sm">
              تصدير CSV
            </a>
          ) : null
        }
      />
      <form className="mb-6 grid gap-3 rounded-3xl border border-line bg-paper p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search">
        <input name="q" defaultValue={sp.q} placeholder="رقم الطلب، الاسم أو الجوال" className="field" aria-label="بحث" />
        <select name="status" defaultValue={sp.status ?? ""} className="field" aria-label="الحالة">
          <option value="">كل الحالات</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s].ar}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-muted">
          من
          <input type="date" name="from" defaultValue={sp.from} className="field" />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          إلى
          <input type="date" name="to" defaultValue={sp.to} className="field" />
        </label>
        <div className="flex gap-2">
          <button className="btn btn-primary min-h-12 flex-1 text-sm">تصفية</button>
          {(sp.q || sp.status || sp.from || sp.to) && (
            <Link href="/admin/orders" className="btn btn-outline min-h-12 text-sm">
              مسح
            </Link>
          )}
        </div>
      </form>

      {orders.length ? (
        <Table>
          <thead>
            <tr>
              <th>الرقم</th>
              <th>العميلة</th>
              <th>الجوال</th>
              <th>المدينة</th>
              <th>القطع</th>
              <th>الإجمالي</th>
              <th>الحالة</th>
              <th>التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  <Link href={`/admin/orders/${o.id}`} dir="ltr" className="font-medium text-plum-700 hover:underline">
                    {o.number}
                  </Link>
                </td>
                <td>
                  {o.customerName}
                  {o.items.some((i) => i.embroideryName) && <span className="ms-2 rounded-full bg-blush px-2 py-0.5 text-[0.7rem] text-plum-900">تطريز</span>}
                </td>
                <td dir="ltr" className="text-end">
                  {o.phone}
                </td>
                <td>{o.city}</td>
                <td>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                <td>{formatPrice(o.total, "ar")}</td>
                <td>
                  <StatusPill status={o.status} />
                </td>
                <td className="whitespace-nowrap text-muted">{dateFmt(o.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty title="لا توجد طلبات" body={sp.q || sp.status || sp.from || sp.to ? "لا توجد طلبات تطابق هذه التصفية." : "ستظهر الطلبات هنا فور وصولها من المتجر."} />
      )}

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label="الصفحات">
          {page > 1 && (
            <Link href={`/admin/orders${qs({ page: page - 1 })}`} className="btn btn-outline min-h-10">
              السابق
            </Link>
          )}
          <span className="text-muted">
            صفحة {page} من {pages}
          </span>
          {page < pages && (
            <Link href={`/admin/orders${qs({ page: page + 1 })}`} className="btn btn-outline min-h-10">
              التالي
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
