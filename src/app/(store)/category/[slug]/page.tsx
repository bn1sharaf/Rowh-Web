import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { VIRTUAL_COLLECTIONS } from "@/lib/constants";
import { Listing, PageHero, parseFilters, type SP } from "@/components/store/Listing";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

async function resolve(slug: string) {
  const v = VIRTUAL_COLLECTIONS[slug];
  if (v) return { name: v.name, description: v.description, seoTitle: null, seoDescription: null, image: null, virtual: slug as "best-sellers" | "new-arrivals" };
  const c = await db.category.findUnique({ where: { slug } });
  if (!c || !c.visible) return null;
  return { ...c, virtual: null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await resolve(decodeURIComponent(slug));
  if (!c) return {};
  return {
    title: c.seoTitle || c.name,
    description: c.seoDescription || c.description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title: c.seoTitle || c.name, description: c.seoDescription || c.description, images: c.image ? [c.image] : ["/og-image.jpg"] },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug: raw } = await params;
  const slug = decodeURIComponent(raw);
  const c = await resolve(slug);
  if (!c) notFound();
  const filters = parseFilters(await searchParams);
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: c.name, item: `${SITE_URL}/category/${slug}` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
      <PageHero title={c.name} description={c.description} crumbs={[{ href: "/", label: "الرئيسية" }, { href: "/shop", label: "المتجر" }, { label: c.name }]} />
      <Suspense>
        <Listing base={c.virtual ? { collection: c.virtual } : { category: slug }} filters={filters} />
      </Suspense>
    </>
  );
}
