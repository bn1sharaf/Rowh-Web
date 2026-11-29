"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ActionForm, Submit } from "@/components/admin/forms";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Badge, Card, abtnOutline, abtnPrimary, ainput, alabel } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { deleteCategory, saveCategory } from "@/app/admin/actions/categories";

type C = { id: string; name: string; slug: string; description: string; image: string | null; seoTitle: string | null; seoDescription: string | null; visible: boolean; sortOrder: number; count: number };

export function CategoriesManager({ cats }: { cats: C[] }) {
  const [editing, setEditing] = useState<C | "new" | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <Card pad={false} className="xl:col-span-3" title={`${cats.length} تصنيف`} actions={<button onClick={() => setEditing("new")} className="text-sm text-plum-700">+ تصنيف جديد</button>}>
        <ul className="divide-y divide-sand-200">
          {cats.map((c) => (
            <li key={c.id} className={`flex items-center gap-3 px-5 py-3 ${editing !== "new" && editing?.id === c.id ? "bg-plum-50/50" : ""}`}>
              <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-t-full rounded-b-md bg-sand">{c.image && <Image src={c.image} alt="" fill sizes="40px" className="object-cover" />}</div>
              <div className="min-w-0 flex-1"><p className="font-medium">{c.name}</p><p className="text-xs text-ink-muted" dir="ltr">/category/{c.slug}</p></div>
              <span className="text-xs text-ink-muted">{c.count} منتج</span>
              <span className="text-xs text-ink-muted">#{c.sortOrder}</span>
              {c.visible ? <Badge tone="green">ظاهر</Badge> : <Badge tone="gray">مخفي</Badge>}
              <button onClick={() => setEditing(c)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-sand" aria-label="تعديل"><Icon name="edit" className="h-4 w-4" /></button>
              <button disabled={pending} onClick={() => confirm(`حذف «${c.name}»؟ المنتجات لن تُحذف.`) && start(async () => { const r = await deleteCategory(c.id); toast(r.ok ? { title: r.message! } : { title: "تعذر الحذف", body: r.error, tone: "error" }); setEditing(null); router.refresh(); })} className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-red-50 hover:text-red-600" aria-label="حذف"><Icon name="trash" className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <p className="border-t border-sand-200 px-5 py-3 text-xs text-ink-muted">المجموعتان «الأكثر مبيعاً» و«وصل حديثاً» تُحدّثان تلقائياً ولا تحتاجان إدارة.</p>
      </Card>
      <div className="xl:col-span-2">
        {editing ? <CategoryForm key={editing === "new" ? "new" : editing.id} c={editing === "new" ? null : editing} onDone={() => setEditing(null)} /> : (
          <Card><div className="py-10 text-center text-sm text-ink-muted">اختاري تصنيفاً لتعديله أو <button onClick={() => setEditing("new")} className="text-plum-700 underline">أضيفي تصنيفاً جديداً</button></div></Card>
        )}
      </div>
    </div>
  );
}

function CategoryForm({ c, onDone }: { c: C | null; onDone: () => void }) {
  const [img, setImg] = useState(c?.image ? [{ url: c.image, alt: "" }] : []);
  return (
    <Card title={c ? `تعديل: ${c.name}` : "تصنيف جديد"}>
      <ActionForm action={saveCategory} className="space-y-4" onSuccess={onDone}>
        {c && <input type="hidden" name="id" value={c.id} />}
        <input type="hidden" name="image" value={img[0]?.url ?? ""} />
        <div><label className={alabel}>الاسم *</label><input name="name" defaultValue={c?.name} required className={ainput} /></div>
        <div><label className={alabel}>الرابط</label><input name="slug" defaultValue={c?.slug} dir="ltr" placeholder="يُنشأ تلقائياً من الاسم" className={ainput} /></div>
        <div><label className={alabel}>الوصف</label><textarea name="description" defaultValue={c?.description} rows={3} className={ainput} /></div>
        <div><label className={alabel}>الصورة</label><ImageUploader value={img} onChange={setImg} multiple={false} withAlt={false} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={alabel}>الترتيب</label><input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className={ainput} dir="ltr" /></div>
          <label className="flex items-end gap-2 pb-3 text-sm"><input name="visible" type="checkbox" defaultChecked={c?.visible ?? true} className="h-4 w-4 accent-plum-700" /> ظاهر في المتجر</label>
        </div>
        <details className="rounded-xl border border-sand-200 p-3">
          <summary className="cursor-pointer text-sm font-medium">SEO</summary>
          <div className="mt-3 space-y-3">
            <div><label className={alabel}>عنوان الصفحة</label><input name="seoTitle" defaultValue={c?.seoTitle ?? ""} className={ainput} /></div>
            <div><label className={alabel}>الوصف التعريفي</label><textarea name="seoDescription" defaultValue={c?.seoDescription ?? ""} rows={2} className={ainput} /></div>
          </div>
        </details>
        <div className="flex gap-2"><Submit className={abtnPrimary}>حفظ</Submit><button type="button" onClick={onDone} className={abtnOutline}>إلغاء</button></div>
      </ActionForm>
    </Card>
  );
}
