import Link from "next/link";
import { dayFmt, Empty, PageHeader, Table } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePage("customers.view");
  const { q } = await searchParams;
  const customers = await prisma.customer.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q.replace(/^0/, "") } }, { city: { contains: q, mode: "insensitive" } }] } : {},
    orderBy: { updatedAt: "desc" },
    take: 200,
    include: { orders: { select: { total: true, status: true, createdAt: true } } },
  });
  return (
    <>
      <PageHeader title="العملاء" description="كل من طلبت من المتجر، مجمّعة برقم الجوال" />
      <form className="mb-6 flex max-w-md gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="الاسم أو الجوال أو المدينة" className="field" aria-label="بحث" />
        <button className="btn btn-primary text-sm">بحث</button>
      </form>
      {customers.length ? (
        <Table>
          <thead>
            <tr>
              <th>الاسم</th>
              <th>الجوال</th>
              <th>المدينة</th>
              <th>الطلبات</th>
              <th>إجمالي الإنفاق</th>
              <th>آخر طلب</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const valid = c.orders.filter((o) => o.status !== "CANCELLED");
              const last = c.orders.reduce<Date | null>((d, o) => (!d || o.createdAt > d ? o.createdAt : d), null);
              return (
                <tr key={c.id}>
                  <td>
                    <Link href={`/admin/customers/${c.id}`} className="text-plum-700 hover:underline">
                      {c.name}
                    </Link>
                  </td>
                  <td dir="ltr" className="text-end">
                    {c.phone}
                  </td>
                  <td>{c.city}</td>
                  <td>{c.orders.length}</td>
                  <td>{formatPrice(valid.reduce((s, o) => s + o.total, 0), "ar")}</td>
                  <td className="text-muted">{last ? dayFmt(last) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <Empty title="لا يوجد عملاء بعد" body="يُضاف العميل تلقائياً مع أول طلب." />
      )}
    </>
  );
}
