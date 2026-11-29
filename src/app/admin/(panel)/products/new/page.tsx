import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";
import { SITE_URL } from "@/lib/site";

export const metadata = { title: "منتج جديد" };
export default async function NewProduct() {
  await requirePage("products");
  const cats = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (<><PageHeader title="منتج جديد" back={{ href: "/admin/products", label: "المنتجات" }} /><ProductForm categories={cats} siteUrl={SITE_URL} /></>);
}
