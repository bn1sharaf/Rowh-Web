import { saveProduct } from "@/app/admin/actions/products";
import { ProductForm } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function NewProduct() {
  await requirePage("products.manage");
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, nameAr: true } });
  return (
    <>
      <PageHeader title="منتج جديد" />
      <ProductForm
        action={saveProduct}
        categories={categories}
        values={{
          nameAr: "", nameEn: "", slug: "", sku: "", shortAr: "", shortEn: "", descriptionAr: "", descriptionEn: "",
          price: "", salePrice: "", stock: 0, active: true, featured: false, isNew: true, categoryIds: [],
          embroideryEnabled: false, embroideryMaxLength: 18, embroideryPrice: "0", embroideryNoteAr: "", embroideryNoteEn: "", embroideryPrepDays: 5, prepDays: 2,
          seoTitleAr: "", seoTitleEn: "", seoDescAr: "", seoDescEn: "", keywords: "", images: [], specs: [], variants: [],
        }}
      />
    </>
  );
}
