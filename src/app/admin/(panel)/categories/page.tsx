import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { CategoriesManager } from "./CategoriesManager";

export const metadata = { title: "التصنيفات" };
export default async function Categories() {
  await requirePage("categories");
  const cats = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="التصنيفات" description="رتبي أقسام المتجر وتحكمي في ظهورها ومعلومات SEO لكل قسم" />
      <CategoriesManager cats={cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, image: c.image, seoTitle: c.seoTitle, seoDescription: c.seoDescription, visible: c.visible, sortOrder: c.sortOrder, count: c._count.products }))} />
    </>
  );
}
