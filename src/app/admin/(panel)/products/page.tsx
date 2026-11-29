import Link from "next/link";
import Image from "next/image";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { sar } from "@/lib/format";
import { Badge, Card, Empty, PageHeader, Table, abtnPrimary, ainput, abtnOutline } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { RowActions } from "./RowActions";

export const metadata = { title: "المنتجات" };

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; status?: string }> }) {
  await requirePage("products");
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = {};
  if (sp.q) where.OR = [{ name: { contains: sp.q } }, { sku: { contains: sp.q } }];
  if (sp.cat) where.categories = { some: { id: sp.cat } };
  if (sp.status === "active") where.active = true;
  if (sp.status === "hidden") where.active = false;
  if (sp.status === "featured") where.featured = true;
  if (sp.status === "embroidery") where.embroideryEnabled = true;
  const [products, cats] = await Promise.all([
    db.product.findMany({ where, orderBy: { createdAt: "desc" }, include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, variants: { select: { stock: true } }, categories: { select: { name: true } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <>
      <PageHeader title="المنتجات" description={`${products.length} منتج`} actions={<Link href="/admin/products/new" className={abtnPrimary}><Icon name="plus" className="h-4 w-4" /> منتج جديد</Link>} />
      <Card pad={false}>
        <form className="flex flex-wrap gap-2 border-b border-sand-200 p-4">
          <input name="q" defaultValue={sp.q} placeholder="ابحثي بالاسم أو SKU" className={`${ainput} max-w-xs`} />
          <select name="cat" defaultValue={sp.cat ?? ""} className={`${ainput} w-auto`}><option value="">كل التصنيفات</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select name="status" defaultValue={sp.status ?? ""} className={`${ainput} w-auto`}>
            <option value="">كل الحالات</option><option value="active">ظاهر</option><option value="hidden">مخفي</option><option value="featured">مميز</option><option value="embroidery">يدعم التطريز</option>
          </select>
          <button className={abtnOutline}>تصفية</button>
        </form>
        {products.length === 0 ? <Empty title="لا توجد منتجات" body="أضيفي أول منتج ليظهر في المتجر." action={<Link href="/admin/products/new" className={abtnPrimary}>إضافة منتج</Link>} /> : (
          <Table>
            <thead><tr><th>المنتج</th><th>السعر</th><th>المخزون</th><th>التصنيف</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => {
                const stock = p.variants.length ? p.variants.reduce((a, v) => a + v.stock, 0) : p.stock;
                return (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:text-plum-700">
                        <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-sand">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-cover" />}</div>
                        <span><span className="block font-medium">{p.name}</span>{p.sku && <span className="text-xs text-ink-muted" dir="ltr">{p.sku}</span>}</span>
                      </Link>
                    </td>
                    <td>{p.salePrice ? <><span className="text-plum-700">{sar(p.salePrice)}</span> <s className="text-xs text-ink-muted">{sar(p.price)}</s></> : sar(p.price)}</td>
                    <td>{stock <= 0 ? <Badge tone="red">نفد</Badge> : stock <= p.lowStockThreshold ? <Badge tone="amber">{stock}</Badge> : stock}</td>
                    <td className="text-xs text-ink-soft">{p.categories.map((c) => c.name).join("، ") || "—"}</td>
                    <td><div className="flex flex-wrap gap-1">{p.active ? <Badge tone="green">ظاهر</Badge> : <Badge tone="gray">مخفي</Badge>}{p.featured && <Badge tone="amber">مميز</Badge>}{p.embroideryEnabled && <Badge>تطريز</Badge>}</div></td>
                    <td><RowActions id={p.id} slug={p.slug} active={p.active} featured={p.featured} /></td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
