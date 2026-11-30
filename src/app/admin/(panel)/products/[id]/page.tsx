import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct, duplicateProduct, saveProduct } from "@/app/admin/actions/products";
import { ActionForm } from "@/components/admin/forms";
import { ProductForm } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";

const toSar = (n: number | null) => (n == null ? "" : String(n / 100));

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; saved?: string }> }) {
  await requirePage("products.manage");
  const { id } = await params;
  const { created, saved } = await searchParams;
  const [p, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } }, categories: true } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, nameAr: true } }),
  ]);
  if (!p) notFound();
  let specs = [];
  try {
    specs = JSON.parse(p.specs);
  } catch {}
  return (
    <>
      <PageHeader
        title={p.nameAr}
        description={`آخر تعديل ${p.updatedAt.toLocaleDateString("ar-SA-u-nu-latn-ca-gregory")}`}
        actions={
          <>
            <Link href={`/p/${p.slug}`} target="_blank" className="btn btn-outline min-h-10 text-sm">
              عرض في المتجر
            </Link>
            <ActionForm action={duplicateProduct}>
              <input type="hidden" name="id" value={p.id} />
              <button className="btn btn-outline min-h-10 text-sm">نسخ المنتج</button>
            </ActionForm>
            <ActionForm action={deleteProduct} confirm="حذف المنتج نهائياً؟ الطلبات السابقة تبقى محفوظة.">
              <input type="hidden" name="id" value={p.id} />
              <button className="btn min-h-10 text-sm text-[#b4424f] hover:bg-[#b4424f]/10">حذف</button>
            </ActionForm>
          </>
        }
      />
      {(created || saved) && (
        <p role="status" className="mb-6 rounded-xl bg-[#e4ebdc] px-4 py-3 text-sm text-sage">
          {created ? "تمت إضافة المنتج." : "تم حفظ التغييرات."}
        </p>
      )}
      <ProductForm
        key={p.updatedAt.toISOString()}
        action={saveProduct}
        categories={categories}
        values={{
          id: p.id,
          nameAr: p.nameAr,
          nameEn: p.nameEn,
          slug: p.slug,
          sku: p.sku,
          shortAr: p.shortAr,
          shortEn: p.shortEn,
          descriptionAr: p.descriptionAr,
          descriptionEn: p.descriptionEn,
          price: toSar(p.price),
          salePrice: toSar(p.salePrice),
          stock: p.stock,
          active: p.active,
          featured: p.featured,
          isNew: p.isNew,
          categoryIds: p.categories.map((c) => c.categoryId),
          embroideryEnabled: p.embroideryEnabled,
          embroideryMaxLength: p.embroideryMaxLength,
          embroideryPrice: toSar(p.embroideryPrice),
          embroideryNoteAr: p.embroideryNoteAr,
          embroideryNoteEn: p.embroideryNoteEn,
          embroideryPrepDays: p.embroideryPrepDays,
          prepDays: p.prepDays,
          seoTitleAr: p.seoTitleAr ?? "",
          seoTitleEn: p.seoTitleEn ?? "",
          seoDescAr: p.seoDescAr ?? "",
          seoDescEn: p.seoDescEn ?? "",
          keywords: p.keywords,
          images: p.images.map((i) => ({ url: i.url, altAr: i.altAr, altEn: i.altEn })),
          specs,
          variants: p.variants.map((v) => ({ id: v.id, nameAr: v.nameAr, nameEn: v.nameEn, colorHex: v.colorHex ?? "", sku: v.sku, priceDelta: String(v.priceDelta / 100), stock: String(v.stock), active: v.active })),
        }}
      />
    </>
  );
}
