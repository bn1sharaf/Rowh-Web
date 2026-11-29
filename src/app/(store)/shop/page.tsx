import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { Listing, PageHero, parseFilters, type SP } from "@/components/store/Listing";

export const metadata: Metadata = {
  title: "كل المنتجات",
  description: "تسوقي سجادات الصلاة الفخمة والمطرزة بالاسم، هدايا الصلاة، المباخر والتحف من روح. الدفع عند الاستلام في جميع مدن السعودية.",
  alternates: { canonical: "/shop" },
};

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const cats = await db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" }, select: { slug: true, name: true } });
  return (
    <>
      <PageHero title="كل المنتجات" description="كل ما نصنعه ونختاره في روح، في مكان واحد." crumbs={[{ href: "/", label: "الرئيسية" }, { label: "المتجر" }]} />
      <div className="container-x no-scrollbar flex gap-2 overflow-x-auto pt-6">
        {cats.map((c) => <Link key={c.slug} href={`/category/${c.slug}`} className="shrink-0 rounded-full border border-sand-300 bg-white px-4 py-2 text-sm text-ink-soft hover:border-plum-300 hover:text-plum-700">{c.name}</Link>)}
      </div>
      <Suspense><Listing base={{}} filters={parseFilters(await searchParams)} /></Suspense>
    </>
  );
}
