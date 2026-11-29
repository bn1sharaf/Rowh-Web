import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, cats] = await Promise.all([
    db.product.findMany({ where: { active: true }, select: { slug: true, updatedAt: true, images: { select: { url: true }, take: 3, orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ where: { visible: true }, select: { slug: true, createdAt: true } }),
  ]);
  const abs = (u: string) => (u.startsWith("http") ? u : SITE_URL + u);
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "daily", priority: 0.9 },
    ...cats.map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITE_URL}/category/best-sellers`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/category/new-arrivals`, changeFrequency: "weekly", priority: 0.7 },
    ...products.map((p) => ({ url: `${SITE_URL}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8, images: p.images.map((i) => abs(i.url)) })),
    ...["about", "shipping", "returns", "privacy", "terms", "contact"].map((p) => ({ url: `${SITE_URL}/p/${p}`, changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
}
