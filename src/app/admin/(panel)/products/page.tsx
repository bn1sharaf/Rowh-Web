import Image from "next/image";
import Link from "next/link";
import { duplicateProduct, toggleProduct } from "@/app/admin/actions/products";
import { ActionForm } from "@/components/admin/forms";
import { Empty, PageHeader, Table } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string }> }) {
  await requirePage("products.manage");
  const { q, show } = await searchParams;
  const products = await prisma.product.findMany({
    where: {
      ...(q ? { OR: [{ nameAr: { contains: q, mode: "insensitive" } }, { nameEn: { contains: q, mode: "insensitive" } }, { sku: { contains: q.toUpperCase() } }] } : {}),
      ...(show === "hidden" ? { active: false } : show === "active" ? { active: true } : {}),
    },
    orderBy: [{ active: "desc" }, { updatedAt: "desc" }],
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, variants: { select: { stock: true } }, categories: { include: { category: { select: { nameAr: true } } } } },
  });
  return (
    <>
      <PageHeader
        title="المنتجات"
        description={`${products.length} منتج`}
        actions={
          <Link href="/admin/products/new" className="btn btn-primary min-h-10 text-sm">
            + منتج جديد
          </Link>
        }
      />
      <form className="mb-6 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="الاسم أو SKU" className="field max-w-xs" aria-label="بحث" />
        <select name="show" defaultValue={show ?? ""} className="field w-auto" aria-label="الحالة">
          <option value="">الكل</option>
          <option value="active">الظاهرة</option>
          <option value="hidden">المخفية</option>
        </select>
        <button className="btn btn-primary text-sm">بحث</button>
      </form>
      {products.length ? (
        <Table>
          <thead>
            <tr>
              <th>المنتج</th>
              <th>السعر</th>
              <th>المخزون</th>
              <th>المبيعات</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stock = p.variants.length ? p.variants.reduce((s, v) => s + v.stock, 0) : p.stock;
              return (
                <tr key={p.id}>
                  <td>
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                      <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-blush">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-cover" />}</span>
                      <span>
                        <span className="block hover:text-plum-700">{p.nameAr}</span>
                        <span className="block text-xs text-muted">
                          <span dir="ltr">{p.sku}</span>
                          {p.categories.length > 0 && ` · ${p.categories.map((c) => c.category.nameAr).join("، ")}`}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="whitespace-nowrap">
                    {p.salePrice != null ? (
                      <>
                        {formatPrice(p.salePrice, "ar")} <s className="text-xs text-muted">{formatPrice(p.price, "ar")}</s>
                      </>
                    ) : (
                      formatPrice(p.price, "ar")
                    )}
                  </td>
                  <td className={stock <= 0 ? "text-[#b4424f]" : ""}>{stock <= 0 ? "نفد" : stock}</td>
                  <td>{p.soldCount}</td>
                  <td>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ${p.active ? "bg-[#e4ebdc] text-sage" : "bg-line text-muted"}`}>{p.active ? "ظاهر" : "مخفي"}</span>
                    {p.embroideryEnabled && <span className="ms-1 rounded-full bg-blush px-2 py-0.5 text-xs text-plum-900">تطريز</span>}
                  </td>
                  <td>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <Link href={`/admin/products/${p.id}`} className="text-plum-700 underline underline-offset-4">
                        تعديل
                      </Link>
                      <ActionForm action={toggleProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="text-muted underline underline-offset-4">{p.active ? "إخفاء" : "إظهار"}</button>
                      </ActionForm>
                      <ActionForm action={duplicateProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="text-muted underline underline-offset-4">نسخ</button>
                      </ActionForm>
                      <Link href={`/p/${p.slug}`} target="_blank" className="text-muted underline underline-offset-4">
                        عرض
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <Empty title="لا توجد منتجات" body={q ? "لا توجد منتجات تطابق البحث." : undefined} href="/admin/products/new" cta="أضيفي أول منتج" />
      )}
    </>
  );
}
