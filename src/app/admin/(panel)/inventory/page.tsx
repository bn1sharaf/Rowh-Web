import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { dateAr } from "@/lib/format";
import { Badge, Card, PageHeader, Table } from "@/components/admin/ui";
import { StockAdjust } from "./StockAdjust";
import { RowActions } from "../products/RowActions";

export const metadata = { title: "المخزون" };

export default async function Inventory({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  await requirePage("inventory");
  const { filter } = await searchParams;
  const [products, history] = await Promise.all([
    db.product.findMany({ orderBy: { name: "asc" }, include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } } } }),
    db.stockAdjustment.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { product: { select: { name: true, variants: { select: { id: true, name: true } } } } } }),
  ]);
  type Row = { key: string; productId: string; variantId: string | null; name: string; variant: string | null; stock: number; threshold: number; image?: string; active: boolean; slug: string; featured: boolean };
  let rows: Row[] = products.flatMap((p): Row[] =>
    p.variants.length
      ? p.variants.map((v) => ({ key: v.id, productId: p.id, variantId: v.id, name: p.name, variant: v.name, stock: v.stock, threshold: p.lowStockThreshold, image: p.images[0]?.url, active: p.active && v.active, slug: p.slug, featured: p.featured }))
      : [{ key: p.id, productId: p.id, variantId: null, name: p.name, variant: null, stock: p.stock, threshold: p.lowStockThreshold, image: p.images[0]?.url, active: p.active, slug: p.slug, featured: p.featured }]
  );
  const low = rows.filter((r) => r.stock > 0 && r.stock <= r.threshold).length;
  const out = rows.filter((r) => r.stock <= 0).length;
  if (filter === "low") rows = rows.filter((r) => r.stock > 0 && r.stock <= r.threshold);
  if (filter === "out") rows = rows.filter((r) => r.stock <= 0);
  return (
    <>
      <PageHeader title="المخزون" description="عدّلي الكميات وتابعي كل حركة على المخزون" />
      <div className="mb-4 flex gap-2 text-sm">
        <Link href="?" className={`rounded-full px-4 py-1.5 ${!filter ? "bg-plum-700 text-white" : "bg-white ring-1 ring-sand-200"}`}>الكل</Link>
        <Link href="?filter=low" className={`rounded-full px-4 py-1.5 ${filter === "low" ? "bg-plum-700 text-white" : "bg-white ring-1 ring-sand-200"}`}>منخفض ({low})</Link>
        <Link href="?filter=out" className={`rounded-full px-4 py-1.5 ${filter === "out" ? "bg-plum-700 text-white" : "bg-white ring-1 ring-sand-200"}`}>نفد ({out})</Link>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card pad={false} className="xl:col-span-2">
          <Table>
            <thead><tr><th>المنتج</th><th>المتوفر</th><th>الحالة</th><th>تعديل الكمية</th><th>الظهور</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td><Link href={`/admin/products/${r.productId}`} className="flex items-center gap-3"><div className="relative h-12 w-9 shrink-0 overflow-hidden rounded-md bg-sand">{r.image && <Image src={r.image} alt="" fill sizes="36px" className="object-cover" />}</div><span><span className="block">{r.name}</span>{r.variant && <span className="text-xs text-ink-muted">{r.variant}</span>}</span></Link></td>
                  <td className="font-display text-xl">{r.stock}</td>
                  <td>{r.stock <= 0 ? <Badge tone="red">نفد</Badge> : r.stock <= r.threshold ? <Badge tone="amber">منخفض</Badge> : <Badge tone="green">جيد</Badge>}</td>
                  <td><StockAdjust productId={r.productId} variantId={r.variantId} /></td>
                  <td>{r.variantId ? (r.active ? <Badge tone="green">ظاهر</Badge> : <Badge tone="gray">مخفي</Badge>) : <RowActions id={r.productId} slug={r.slug} active={r.active} featured={r.featured} compact={false} />}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <Card title="سجل حركة المخزون" pad={false}>
          <ul className="max-h-[640px] divide-y divide-sand-200 overflow-y-auto">
            {history.map((h) => (
              <li key={h.id} className="px-5 py-3 text-sm">
                <div className="flex justify-between gap-2"><span>{h.product.name}{h.variantId && ` · ${h.product.variants.find((v) => v.id === h.variantId)?.name ?? ""}`}</span><span className={h.change >= 0 ? "text-emerald-700" : "text-red-600"} dir="ltr">{h.change >= 0 ? "+" : ""}{h.change}</span></div>
                <p className="text-xs text-ink-muted">{h.reason} · الرصيد {h.resulting} · {h.by} · {dateAr(h.createdAt)}</p>
              </li>
            ))}
            {history.length === 0 && <li className="px-5 py-8 text-center text-sm text-ink-muted">لا توجد حركات بعد</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
