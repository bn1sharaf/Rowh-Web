"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { deleteProduct, duplicateProduct, toggleProduct } from "@/app/admin/actions/products";
import type { ActionResult } from "@/components/admin/forms";

export function RowActions({ id, slug, active, featured, compact = true }: { id: string; slug: string; active: boolean; featured: boolean; compact?: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      const r = await fn();
      if (r.ok) { r.message && toast({ title: r.message }); r.redirect ? router.push(r.redirect) : router.refresh(); }
      else toast({ title: "تعذر التنفيذ", body: r.error, tone: "error" });
    });
  const b = "grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-sand hover:text-plum-700 disabled:opacity-40";
  return (
    <div className={`flex items-center gap-0.5 ${pending ? "opacity-50" : ""}`}>
      {compact && <Link href={`/admin/products/${id}`} className={b} title="تعديل"><Icon name="edit" className="h-4 w-4" /></Link>}
      <a href={`/product/${slug}`} target="_blank" className={b} title="عرض في المتجر"><Icon name="eye" className="h-4 w-4" /></a>
      <button disabled={pending} onClick={() => run(() => toggleProduct(id, "featured"))} className={b} title={featured ? "إزالة من المميزة" : "تمييز"}><Icon name="star" className={`h-4 w-4 ${featured ? "fill-gold text-gold" : ""}`} /></button>
      <button disabled={pending} onClick={() => run(() => toggleProduct(id, "active"))} className={b} title={active ? "إخفاء" : "إظهار"}><Icon name={active ? "eye" : "close"} className="h-4 w-4" /></button>
      <button disabled={pending} onClick={() => run(() => duplicateProduct(id))} className={b} title="نسخ"><Icon name="copy" className="h-4 w-4" /></button>
      <button disabled={pending} onClick={() => confirm("حذف المنتج نهائياً؟ الطلبات السابقة تحتفظ ببياناتها.") && run(() => deleteProduct(id))} className={`${b} hover:!text-red-600`} title="حذف"><Icon name="trash" className="h-4 w-4" /></button>
    </div>
  );
}
