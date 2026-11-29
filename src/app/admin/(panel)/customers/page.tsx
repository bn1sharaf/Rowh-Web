import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { sar, dayAr, displayPhone, normalizePhone } from "@/lib/format";
import { Card, Empty, PageHeader, Pager, Table, abtnOutline, ainput } from "@/components/admin/ui";

export const metadata = { title: "العملاء" };
const PER = 30;

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; sort?: string }> }) {
  await requirePage("customers");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.CustomerWhereInput = sp.q ? { OR: [{ name: { contains: sp.q } }, { phone: { contains: normalizePhone(sp.q) ?? (sp.q.replace(/\D/g, "") || sp.q) } }, { city: { contains: sp.q } }] } : {};
  const [rows, total] = await Promise.all([
    db.customer.findMany({ where, include: { orders: { select: { total: true, status: true, createdAt: true } } }, orderBy: { createdAt: "desc" } }),
    db.customer.count({ where }),
  ]);
  const enriched = rows.map((c) => {
    const valid = c.orders.filter((o) => o.status !== "CANCELLED");
    return { ...c, count: c.orders.length, spent: valid.reduce((a, o) => a + o.total, 0), last: c.orders.reduce<Date | null>((a, o) => (!a || o.createdAt > a ? o.createdAt : a), null) };
  });
  if (sp.sort === "spent") enriched.sort((a, b) => b.spent - a.spent);
  if (sp.sort === "orders") enriched.sort((a, b) => b.count - a.count);
  const pageRows = enriched.slice((page - 1) * PER, page * PER);
  return (
    <>
      <PageHeader title="العملاء" description={`${total} عميلة`} />
      <Card pad={false}>
        <form className="flex flex-wrap gap-2 border-b border-sand-200 p-4">
          <input name="q" defaultValue={sp.q} placeholder="الاسم أو الجوال أو المدينة" className={`${ainput} max-w-xs`} />
          <select name="sort" defaultValue={sp.sort ?? ""} className={`${ainput} w-auto`}><option value="">الأحدث</option><option value="spent">الأعلى إنفاقاً</option><option value="orders">الأكثر طلبات</option></select>
          <button className={abtnOutline}>بحث</button>
        </form>
        {pageRows.length === 0 ? <Empty icon="users" title="لا يوجد عملاء بعد" body="يُنشأ ملف العميلة تلقائياً مع أول طلب لها." /> : (
          <Table>
            <thead><tr><th>العميلة</th><th>الجوال</th><th>المدينة</th><th>الطلبات</th><th>إجمالي الإنفاق</th><th>آخر طلب</th></tr></thead>
            <tbody>
              {pageRows.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/admin/customers/${c.id}`} className="font-medium hover:text-plum-700">{c.name}</Link></td>
                  <td dir="ltr" className="text-right">{displayPhone(c.phone)}</td>
                  <td>{c.city}</td>
                  <td>{c.count}</td>
                  <td>{sar(c.spent)}</td>
                  <td className="text-xs text-ink-muted">{c.last ? dayAr(c.last) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pager page={page} pages={Math.ceil(enriched.length / PER)} query={{ q: sp.q, sort: sp.sort }} />
      </Card>
    </>
  );
}
