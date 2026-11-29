import Link from "next/link";
import { dayFmt, Panel, PageHeader, StatusPill, Table } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { ORDER_STATUSES, statusLabels } from "@/lib/order-status";
import { lowStockThreshold } from "@/lib/settings";

const sar = (n: number) => formatPrice(n, "ar");

export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  await requirePage("dashboard.view");
  const { denied } = await searchParams;
  const since = new Date(Date.now() - 29 * 86400_000);
  since.setHours(0, 0, 0, 0);
  const threshold = await lowStockThreshold();

  const [byStatus, sales, recent, best, low, lowVariants, period] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true }, _count: { _all: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.product.findMany({ orderBy: { soldCount: "desc" }, take: 5, select: { id: true, nameAr: true, soldCount: true } }),
    prisma.product.findMany({ where: { stock: { lte: threshold }, variants: { none: {} } }, select: { id: true, nameAr: true, stock: true }, orderBy: { stock: "asc" }, take: 8 }),
    prisma.productVariant.findMany({ where: { stock: { lte: threshold }, active: true }, select: { id: true, nameAr: true, stock: true, product: { select: { id: true, nameAr: true } } }, orderBy: { stock: "asc" }, take: 8 }),
    prisma.order.findMany({ where: { createdAt: { gte: since }, status: { not: "CANCELLED" } }, select: { createdAt: true, total: true } }),
  ]);
  const count = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all]));
  const totalOrders = byStatus.reduce((s, r) => s + r._count._all, 0);

  // Revenue per day for the last 30 days (Riyadh time)
  const key = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d);
  const days = Array.from({ length: 30 }, (_, i) => new Date(since.getTime() + i * 86400_000));
  const perDay = new Map(days.map((d) => [key(d), 0]));
  for (const o of period) perDay.set(key(o.createdAt), (perDay.get(key(o.createdAt)) ?? 0) + o.total);
  const series = days.map((d) => ({ d, v: perDay.get(key(d)) ?? 0 }));
  const max = Math.max(1, ...series.map((s) => s.v));
  const periodTotal = series.reduce((s, x) => s + x.v, 0);

  const cards = [
    { label: "إجمالي المبيعات", value: sar(sales._sum.total ?? 0), hint: "بدون الطلبات الملغاة" },
    { label: "كل الطلبات", value: String(totalOrders) },
    { label: "بانتظار الإجراء", value: String((count.NEW ?? 0) + (count.PENDING_CONFIRMATION ?? 0)), href: "/admin/orders?status=NEW" },
    { label: "آخر ٣٠ يوماً", value: sar(periodTotal) },
  ];
  const lowAll = [
    ...low.map((p) => ({ id: p.id, name: p.nameAr, stock: p.stock })),
    ...lowVariants.map((v) => ({ id: v.product.id, name: `${v.product.nameAr} · ${v.nameAr}`, stock: v.stock })),
  ].slice(0, 8);

  return (
    <>
      <PageHeader title="نظرة عامة" description="ملخص المتجر" />
      {denied && <p className="mb-6 rounded-xl bg-[#f3e4c9] px-4 py-3 text-sm text-[#7a5a1f]">ليست لديك صلاحية لفتح تلك الصفحة.</p>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const body = (
            <>
              <p className="text-sm text-muted">{c.label}</p>
              <p className="mt-2 font-display text-2xl text-plum-900 md:text-3xl">{c.value}</p>
              {c.hint && <p className="mt-1 text-xs text-muted">{c.hint}</p>}
            </>
          );
          return c.href ? (
            <Link key={c.label} href={c.href} className="rounded-3xl border border-line bg-paper p-5 hover:border-plum-500/40">
              {body}
            </Link>
          ) : (
            <div key={c.label} className="rounded-3xl border border-line bg-paper p-5">
              {body}
            </div>
          );
        })}
      </div>

      <Panel title="الطلبات حسب الحالة" className="mt-6">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ORDER_STATUSES.map((s) => (
            <li key={s}>
              <Link href={`/admin/orders?status=${s}`} className="flex items-center justify-between rounded-2xl bg-linen px-4 py-3 hover:bg-plum-100/50">
                <span className="text-sm">{statusLabels[s].ar}</span>
                <span className="font-display text-lg text-plum-900">{count[s] ?? 0}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="الإيرادات اليومية · آخر ٣٠ يوماً" className="mt-6">
        <div className="flex h-48 items-end gap-[3px]" role="img" aria-label={`إيرادات آخر ٣٠ يوماً: ${sar(periodTotal)}`}>
          {series.map((s) => (
            <div key={s.d.toISOString()} className="group relative flex h-full flex-1 items-end">
              <div className={`w-full rounded-t-md transition-colors ${s.v ? "bg-plum-700 group-hover:bg-plum-500" : "bg-line"}`} style={{ height: `${s.v ? Math.max(4, (s.v / max) * 100) : 2}%` }} />
              <div className="pointer-events-none absolute bottom-full start-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-plum-900 px-2 py-1 text-xs text-paper group-hover:block rtl:translate-x-1/2">
                {dayFmt(s.d)}: {sar(s.v)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{dayFmt(series[0].d)}</span>
          <span>{dayFmt(series[series.length - 1].d)}</span>
        </div>
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="الأكثر مبيعاً">
          <ol className="space-y-2">
            {best.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 text-sm">
                <Link href={`/admin/products/${p.id}`} className="hover:text-plum-700">
                  {p.nameAr}
                </Link>
                <span className="text-muted">{p.soldCount} قطعة</span>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title={`مخزون منخفض (${threshold} أو أقل)`} actions={<Link href="/admin/inventory" className="text-sm text-plum-700 underline underline-offset-4">المخزون</Link>}>
          {lowAll.length ? (
            <ul className="space-y-2">
              {lowAll.map((p, i) => (
                <li key={i} className="flex items-center justify-between gap-4 text-sm">
                  <Link href={`/admin/products/${p.id}`} className="hover:text-plum-700">
                    {p.name}
                  </Link>
                  <span className={p.stock <= 0 ? "text-[#b4424f]" : "text-[#7a5a1f]"}>{p.stock <= 0 ? "نفد" : `${p.stock} متبقٍ`}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">كل المنتجات بكميات جيدة.</p>
          )}
        </Panel>
      </div>

      <Panel title="أحدث الطلبات" className="mt-6" actions={<Link href="/admin/orders" className="text-sm text-plum-700 underline underline-offset-4">كل الطلبات</Link>}>
        {recent.length ? (
          <Table>
            <thead>
              <tr>
                <th>الرقم</th>
                <th>العميلة</th>
                <th>المدينة</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
                <th>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/orders/${o.id}`} dir="ltr" className="text-plum-700 underline-offset-4 hover:underline">
                      {o.number}
                    </Link>
                  </td>
                  <td>{o.customerName}</td>
                  <td>{o.city}</td>
                  <td>{sar(o.total)}</td>
                  <td>
                    <StatusPill status={o.status} />
                  </td>
                  <td className="text-muted">{dayFmt(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-sm text-muted">لا توجد طلبات بعد. ستظهر هنا فور وصول أول طلب من المتجر.</p>
        )}
      </Panel>
    </>
  );
}
