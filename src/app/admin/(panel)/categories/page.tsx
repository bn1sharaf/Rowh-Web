import Image from "next/image";
import { deleteCategory, saveCategory } from "@/app/admin/actions/categories";
import { ActionForm, Check, Field, SubmitButton } from "@/components/admin/forms";
import { SingleImageField } from "@/components/admin/image-upload";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Cat = Awaited<ReturnType<typeof prisma.category.findMany>>[number];

function CategoryFields({ c }: { c?: Cat }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="الاسم بالعربية" name="nameAr" defaultValue={c?.nameAr} required />
      <Field label="الاسم بالإنجليزية" name="nameEn" defaultValue={c?.nameEn} dir="ltr" />
      <Field label="الرابط (slug)" name="slug" defaultValue={c?.slug} dir="ltr" hint="يظهر في الرابط: /c/الرابط" />
      <Field label="الترتيب" name="sortOrder" defaultValue={c?.sortOrder ?? 0} type="number" dir="ltr" />
      <Field label="الوصف بالعربية" name="descriptionAr" defaultValue={c?.descriptionAr} textarea rows={2} />
      <Field label="الوصف بالإنجليزية" name="descriptionEn" defaultValue={c?.descriptionEn} textarea rows={2} dir="ltr" />
      <Field label="عنوان SEO بالعربية" name="seoTitleAr" defaultValue={c?.seoTitleAr} />
      <Field label="عنوان SEO بالإنجليزية" name="seoTitleEn" defaultValue={c?.seoTitleEn} dir="ltr" />
      <Field label="وصف SEO بالعربية" name="seoDescAr" defaultValue={c?.seoDescAr} textarea rows={2} />
      <Field label="وصف SEO بالإنجليزية" name="seoDescEn" defaultValue={c?.seoDescEn} textarea rows={2} dir="ltr" />
      <SingleImageField name="image" defaultValue={c?.image} label="صورة التصنيف" />
      <div className="self-center">
        <Check label="ظاهر في المتجر" name="visible" defaultChecked={c?.visible ?? true} />
      </div>
    </div>
  );
}

export default async function CategoriesPage() {
  await requirePage("categories.manage");
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="التصنيفات" description="«الأكثر مبيعاً» و«وصل حديثاً» مجموعات تلقائية ولا تحتاج تعديلاً." />
      <div className="space-y-3">
        {categories.map((c) => (
          <details key={c.id} className="group rounded-3xl border border-line bg-paper">
            <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-blush/60">{c.image && <Image src={c.image} alt="" fill sizes="48px" className="object-cover" />}</span>
              <span className="flex-1">
                <span className="block">{c.nameAr}</span>
                <span className="block text-xs text-muted">
                  /c/{c.slug} · {c._count.products} منتج {!c.visible && "· مخفي"}
                </span>
              </span>
              <span className="text-sm text-plum-700 group-open:hidden">تعديل</span>
            </summary>
            <div className="border-t border-line p-4 md:p-6">
              <ActionForm action={saveCategory}>
                <CategoryFields c={c} />
                <div className="mt-5">
                  <SubmitButton className="btn btn-primary min-h-10 text-sm">حفظ</SubmitButton>
                </div>
              </ActionForm>
              <ActionForm action={deleteCategory} confirm={`حذف تصنيف «${c.nameAr}»؟ المنتجات لن تُحذف.`} className="mt-3">
                <input type="hidden" name="id" value={c.id} />
                <button className="text-sm text-[#b4424f] underline underline-offset-4">حذف التصنيف</button>
              </ActionForm>
            </div>
          </details>
        ))}
      </div>
      <Panel title="تصنيف جديد" className="mt-8">
        <ActionForm action={saveCategory} resetOnSuccess>
          <CategoryFields />
          <div className="mt-5">
            <SubmitButton className="btn btn-primary min-h-10 text-sm">إضافة التصنيف</SubmitButton>
          </div>
        </ActionForm>
      </Panel>
    </>
  );
}
