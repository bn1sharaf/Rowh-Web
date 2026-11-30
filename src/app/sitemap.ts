import type { MetadataRoute } from "next";
import { virtualCollections } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, select: { slug: true, updatedAt: true, images: { select: { url: true }, orderBy: { sortOrder: "asc" } } } }),
    prisma.category.findMany({ where: { visible: true }, select: { slug: true, updatedAt: true } }),
  ]);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "weekly", priority: 0.8 },
    ...categories.map((c) => ({ url: `${base}/c/${c.slug}`, lastModified: c.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...Object.keys(virtualCollections).map((s) => ({ url: `${base}/c/${s}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...products.map((p) => ({ url: `${base}/p/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.9, images: p.images.map((i) => `${base}${i.url}`) })),
    ...["shipping", "returns", "privacy", "terms"].map((s) => ({ url: `${base}/info/${s}`, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
