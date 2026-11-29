import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing, PageHero, parseFilters, type SP } from "@/components/store/Listing";

export const metadata: Metadata = { title: "البحث", robots: { index: false, follow: true } };

export default async function Search({ searchParams }: { searchParams: Promise<SP> }) {
  const f = parseFilters(await searchParams);
  const q = f.q?.trim() || "";
  return (
    <>
      <PageHero title={q ? `نتائج البحث عن «${q}»` : "البحث"} crumbs={[{ href: "/", label: "الرئيسية" }, { label: "البحث" }]} />
      <Suspense><Listing base={{ q }} filters={f} emptyTitle={q ? "لم نجد ما تبحثين عنه" : "اكتبي ما تبحثين عنه في خانة البحث"} /></Suspense>
    </>
  );
}
