import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";
import { SITE_URL } from "@/lib/site";
import { RowActions } from "../RowActions";

export const metadata = { title: "تعديل منتج" };
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requirePage("products");
  const { id } = await params;
  const [p, cats] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } }, categories: { select: { id: true } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();
  let specs = [];
  try { specs = JSON.parse(p.specs); } catch {}
  return (
    <>
      <PageHeader title={p.name} description={`تم بيع ${p.soldCount} قطعة`} back={{ href: "/admin/products", label: "المنتجات" }} actions={<RowActions id={p.id} slug={p.slug} active={p.active} featured={p.featured} compact={false} />} />
      <ProductForm
        key={p.updatedAt.toISOString()}
        siteUrl={SITE_URL}
        categories={cats}
        initial={{
          id: p.id, name: p.name, slug: p.slug, shortDescription: p.shortDescription, description: p.description, specs, price: p.price, salePrice: p.salePrice, sku: p.sku, stock: p.stock,
          lowStockThreshold: p.lowStockThreshold, featured: p.featured, active: p.active, isNew: p.isNew, embroideryEnabled: p.embroideryEnabled, embroideryPrice: p.embroideryPrice,
          embroideryMaxLength: p.embroideryMaxLength, embroideryInstructions: p.embroideryInstructions, prepDays: p.prepDays, seoTitle: p.seoTitle, seoDescription: p.seoDescription, keywords: p.keywords,
          categoryIds: p.categories.map((c) => c.id), images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
          variants: p.variants.map((v) => ({ id: v.id, name: v.name, colorHex: v.colorHex, priceDelta: v.priceDelta, stock: v.stock, sku: v.sku, active: v.active })),
        }}
      />
    </>
  );
}
