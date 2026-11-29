import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/constants";
import { sar, dayAr, dateAr } from "@/lib/format";
import { Card, Empty, PageHeader, StatusBadge, Badge, abtnOutline } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "الرئيسية" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string; range?: string }> }) {
  const admin = await requirePage("dashboard");
  const sp = await searchParams;
  const days = sp.range === "7" ? 7 : sp.range === "90" ? 90 : 30;
  const since = new Date(Date.now() - days * 864e5);
  since.setHours(0, 0, 0, 0);

  const [byStatus, valid, recent, periodOrders, topItems, products] = await Promise.all([
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true }, _count: true }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    db.order.findMany({ where: { createdAt: { gte: since }, status: { not: "CANCELLED" } }, select: { createdAt: true, total: true } }),
    db.orderItem.groupBy({ by: ["productId", "productName"], where: { order: { status: { not: "CANCELLED" } } }, _sum: { quantity: true, lineTotal: true }, orderBy: { _sum: { quantity: "desc" } }, take: 5 }),
    db.product.findMany({ select: { id: true, name: true, stock: true, lowStockThreshold: true, active: true, images: { take: 1, orderBy: { sortOrder: "asc" } }, variants: { select: { name: true, stock: true } } } }),
  ]);
  const count = (s: string) => byStatus.find((b) => b.status === s)?._count ?? 0;
  const totalOrders = byStatus.reduce((a, b) => a + b._count, 0);
  const pending = count("NEW") + count("PENDING");
  const periodRevenue = periodOrders.reduce((a, o) => a + o.total, 0);
  const low = products
    .map((p) => ({ ...p, qty: p.variants.length ? p.variants.reduce((a, v) => a + v.stock, 0) : p.stock }))
    .filter((p) => p.active && p.qty <= p.lowStockThreshold)
    .sort((a, b) => a.qty - b.qty);

  // revenue per day
  const series: { day: Date; total: number; orders: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    series.push({ day: d, total: 0, orders: 0 });
  }
  for (const o of periodOrders) {
    const d = new Date(o.createdAt); d.setHours(0, 0, 0, 0);
    const s = series.find((x) => x.day.getTime() === d.getTime());
    if (s) (s.total += o.total, s.orders++);
  }
  const max = Math.max(1, ...series.map((s) => s.total));

  return (
    <>
      {sp.denied && <div className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">ليست لديك صلاحية لفتح تلك الصفحة.</div>}
      <PageHeader title={`أهلاً ${admin.name}`} description="نظرة سريعة على أداء المتجر" actions={<Link href="/admin/orders?status=NEW" className={abtnOutline}><Icon name="receipt" className="h-4 w-4" /> الطلبات الجديدة ({pending})</Link>} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="إجمالي المبيعات" value={sar(valid._sum.total ?? 0)} sub="كل الطلبات غير الملغاة" icon="cash" />
        <Kpi label="إجمالي الطلبات" value={String(totalOrders)} sub={`${valid._count} طلب فعّال`} icon="receipt" />
        <Kpi label="بانتظار الإجراء" value={String(pending)} sub="جديد + بانتظار التأكيد" icon="alert" highlight={pending > 0} />
        <Kpi label={`مبيعات آخر ${days} يوماً`} value={sar(periodRevenue)} sub={`${periodOrders.length} طلب`} icon="chart" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {ORDER_STATUSES.map((s) => (
          <Link key={s.key} href={`/admin/orders?status=${s.key}`} className="rounded-xl border border-sand-200 bg-white px-4 py-3 transition hover:border-plum-200">
            <p className="text-xs text-ink-muted">{s.label}</p>
            <p className="mt-1 font-display text-2xl text-plum-900">{count(s.key)}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="الإيرادات حسب اليوم" className="xl:col-span-2" actions={
          <div className="flex gap-1 text-xs">{[7, 30, 90].map((d) => <Link key={d} href={`?range=${d}`} className={`rounded-lg px-2.5 py-1 ${d === days ? "bg-plum-700 text-white" : "text-ink-muted hover:bg-sand"}`}>{d} يوم</Link>)}</div>
        }>
          {periodOrders.length === 0 ? <Empty icon="chart" title="لا توجد مبيعات في هذه الفترة" body="ستظهر هنا الإيرادات اليومية بمجرد وصول الطلبات." /> : (
            <div>
              <div className="flex h-56 items-end gap-[3px]" role="img" aria-label="رسم بياني للإيرادات اليومية">
                {series.map((s) => (
                  <div key={s.day.toISOString()} className="group relative flex h-full flex-1 flex-col justify-end">
                    <div className="w-full rounded-t-md bg-plum-200 transition-colors group-hover:bg-plum-600" style={{ height: `${Math.max(s.total ? 4 : 1, (s.total / max) * 100)}%` }} />
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-plum-900 px-2.5 py-1.5 text-xs text-white group-hover:block">{dayAr(s.day)}<br />{sar(s.total)} · {s.orders} طلب</div>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-ink-muted"><span>{dayAr(series[0].day)}</span><span>اليوم</span></div>
            </div>
          )}
        </Card>

        <Card title="الأكثر مبيعاً" pad={false}>
          {topItems.length === 0 ? <Empty icon="box" title="لا توجد مبيعات بعد" /> : (
            <ul className="divide-y divide-sand-200">
              {topItems.map((t, i) => (
                <li key={t.productId ?? t.productName} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-sand text-xs text-ink-soft">{i + 1}</span>
                  <span className="flex-1">{t.productName}</span>
                  <span className="text-ink-muted">{t._sum.quantity} قطعة</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="أحدث الطلبات" className="xl:col-span-2" pad={false} actions={<Link href="/admin/orders" className="text-sm text-plum-700">عرض الكل</Link>}>
          {recent.length === 0 ? <Empty icon="receipt" title="لم تصل طلبات بعد" body="عندما تطلب عميلة من المتجر سيظهر طلبها هنا فوراً." /> : (
            <ul className="divide-y divide-sand-200">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm hover:bg-ivory">
                    <span className="font-latin text-base font-semibold text-plum-800" dir="ltr">{o.number}</span>
                    <span className="flex-1">{o.customerName} <span className="text-ink-muted">· {o.city}</span></span>
                    <StatusBadge status={o.status} />
                    <span className="w-24 text-left">{sar(o.total)}</span>
                    <span className="w-full text-xs text-ink-muted sm:w-36">{dateAr(o.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="مخزون منخفض" pad={false} actions={<Link href="/admin/inventory" className="text-sm text-plum-700">المخزون</Link>}>
          {low.length === 0 ? <Empty icon="check" title="المخزون بحالة جيدة" /> : (
            <ul className="divide-y divide-sand-200">
              {low.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <div className="relative h-10 w-8 shrink-0 overflow-hidden rounded-md bg-sand">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="32px" className="object-cover" />}</div>
                  <Link href={`/admin/products/${p.id}`} className="flex-1 hover:text-plum-700">{p.name}</Link>
                  {p.qty <= 0 ? <Badge tone="red">نفد</Badge> : <Badge tone="amber">{p.qty} متبقي</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function Kpi({ label, value, sub, icon, highlight }: { label: string; value: string; sub: string; icon: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${highlight ? "border-gold/40 bg-[#FBF5EA]" : "border-sand-200 bg-white"}`}>
      <div className="flex items-center justify-between text-ink-muted"><span className="text-[13px]">{label}</span><Icon name={icon} className="h-5 w-5 text-plum-300" /></div>
      <p className="mt-3 font-display text-[26px] leading-none text-plum-900">{value}</p>
      <p className="mt-2 text-xs text-ink-muted">{sub}</p>
    </div>
  );
}
