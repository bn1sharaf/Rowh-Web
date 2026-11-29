import type { Prisma } from "@prisma/client";
import { db } from "./db";

export const cardInclude = {
  images: { orderBy: { sortOrder: "asc" }, take: 2 },
  variants: { where: { active: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, colorHex: true, stock: true } },
} satisfies Prisma.ProductInclude;

export type CardProduct = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export type Sort = "featured" | "newest" | "price-asc" | "price-desc" | "best";
export type Filters = {
  category?: string;
  collection?: "best-sellers" | "new-arrivals";
  q?: string;
  sort?: Sort;
  min?: number;
  max?: number;
  embroidery?: boolean;
  inStock?: boolean;
  limit?: number;
};

export function availableStock(p: { stock: number; variants: { stock: number }[] }) {
  return p.variants.length ? p.variants.reduce((a, v) => a + Math.max(0, v.stock), 0) : Math.max(0, p.stock);
}

export async function findProducts(f: Filters) {
  const where: Prisma.ProductWhereInput = { active: true };
  const AND: Prisma.ProductWhereInput[] = [];
  if (f.category) AND.push({ categories: { some: { slug: f.category } } });
  if (f.collection === "new-arrivals") AND.push({ isNew: true });
  // best-sellers: every active product, ranked by units sold (never an empty page on a new store)
  if (f.embroidery) AND.push({ embroideryEnabled: true });
  if (f.q) {
    const terms = f.q.trim().split(/\s+/).filter(Boolean).slice(0, 5);
    for (const t of terms) AND.push({ OR: [{ name: { contains: t } }, { shortDescription: { contains: t } }, { description: { contains: t } }, { keywords: { contains: t } }, { categories: { some: { name: { contains: t } } } }] });
  }
  if (AND.length) where.AND = AND;

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    f.sort === "newest" ? [{ createdAt: "desc" }]
    : f.sort === "best" || f.collection === "best-sellers" ? [{ soldCount: "desc" }, { createdAt: "desc" }]
    : f.sort === "price-asc" ? [{ price: "asc" }]
    : f.sort === "price-desc" ? [{ price: "desc" }]
    : [{ featured: "desc" }, { soldCount: "desc" }, { createdAt: "desc" }];

  let rows = await db.product.findMany({ where, include: cardInclude, orderBy });
  // price filters & stock use effective price, so apply after fetching (catalog sizes are small)
  const eff = (p: CardProduct) => (p.salePrice && p.salePrice < p.price ? p.salePrice : p.price);
  if (f.min != null) rows = rows.filter((p) => eff(p) >= f.min!);
  if (f.max != null) rows = rows.filter((p) => eff(p) <= f.max!);
  if (f.inStock) rows = rows.filter((p) => availableStock(p) > 0);
  if (f.sort === "price-asc") rows.sort((a, b) => eff(a) - eff(b));
  if (f.sort === "price-desc") rows.sort((a, b) => eff(b) - eff(a));
  return f.limit ? rows.slice(0, f.limit) : rows;
}
