import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { pick, type Locale } from "./i18n/config";

export const productInclude = {
  images: { orderBy: { sortOrder: "asc" } },
  variants: { where: { active: true }, orderBy: { sortOrder: "asc" } },
  categories: { include: { category: true } },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export type Spec = { labelAr: string; labelEn: string; valueAr: string; valueEn: string };

/** A product shaped for the storefront in one language. Serialisable for client components. */
export type ProductView = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  short: string;
  description: string;
  price: number;
  salePrice: number | null;
  effectivePrice: number;
  stock: number;
  isNew: boolean;
  featured: boolean;
  images: { url: string; alt: string }[];
  variants: { id: string; name: string; colorHex: string | null; priceDelta: number; stock: number }[];
  specs: { label: string; value: string }[];
  categories: { slug: string; name: string }[];
  embroidery: null | { maxLength: number; price: number; note: string; prepDays: number };
  prepDays: number;
  seoTitle: string;
  seoDesc: string;
  keywords: string;
};

export function toView(p: ProductRow, locale: Locale): ProductView {
  let specs: Spec[] = [];
  try {
    specs = JSON.parse(p.specs);
  } catch {}
  const name = pick(p, "name", locale);
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name,
    short: pick(p, "short", locale),
    description: pick(p, "description", locale),
    price: p.price,
    salePrice: p.salePrice,
    effectivePrice: p.salePrice != null && p.salePrice < p.price ? p.salePrice : p.price,
    stock: p.variants.length ? p.variants.reduce((s, v) => s + v.stock, 0) : p.stock,
    isNew: p.isNew,
    featured: p.featured,
    images: p.images.map((i) => ({ url: i.url, alt: pick(i, "alt", locale) || name })),
    variants: p.variants.map((v) => ({
      id: v.id,
      name: pick(v, "name", locale),
      colorHex: v.colorHex,
      priceDelta: v.priceDelta,
      stock: v.stock,
    })),
    specs: specs.map((s) => ({
      label: locale === "ar" ? s.labelAr : s.labelEn || s.labelAr,
      value: locale === "ar" ? s.valueAr : s.valueEn || s.valueAr,
    })),
    categories: p.categories
      .filter((c) => c.category.visible)
      .map((c) => ({ slug: c.category.slug, name: pick(c.category, "name", locale) })),
    embroidery: p.embroideryEnabled
      ? {
          maxLength: p.embroideryMaxLength,
          price: p.embroideryPrice,
          note: pick(p, "embroideryNote", locale),
          prepDays: p.embroideryPrepDays,
        }
      : null,
    prepDays: p.prepDays,
    seoTitle: pick(p, "seoTitle", locale) || name,
    seoDesc: pick(p, "seoDesc", locale) || pick(p, "short", locale),
    keywords: p.keywords,
  };
}

/** Virtual collections that are computed rather than assigned. */
export const virtualCollections = {
  "best-sellers": { nameAr: "الأكثر مبيعاً", nameEn: "Best sellers", descAr: "القطع التي اختارتها عميلاتنا أكثر من غيرها.", descEn: "The pieces our customers choose most." },
  "new-arrivals": { nameAr: "وصل حديثاً", nameEn: "New in", descAr: "أحدث ما خاطته روح.", descEn: "The newest pieces from Rowh." },
} as const;
export type VirtualSlug = keyof typeof virtualCollections;
export function isVirtual(slug: string): slug is VirtualSlug {
  return slug in virtualCollections;
}

export type SortKey = "featured" | "best" | "newest" | "priceAsc" | "priceDesc";
export const sortKeys: SortKey[] = ["featured", "best", "newest", "priceAsc", "priceDesc"];

export type ListingFilters = {
  category?: string;
  q?: string;
  sort?: SortKey;
  embroidery?: boolean;
  inStock?: boolean;
  sale?: boolean;
};

export async function listProducts(f: ListingFilters, locale: Locale) {
  const where: Prisma.ProductWhereInput = { active: true };
  const and: Prisma.ProductWhereInput[] = [];
  if (f.category === "new-arrivals") and.push({ isNew: true });
  else if (f.category && f.category !== "best-sellers") and.push({ categories: { some: { category: { slug: f.category } } } });
  if (f.embroidery) and.push({ embroideryEnabled: true });
  if (f.inStock) and.push({ OR: [{ stock: { gt: 0 } }, { variants: { some: { stock: { gt: 0 }, active: true } } }] });
  if (f.sale) and.push({ salePrice: { not: null } });
  if (f.q) {
    const q = f.q.trim();
    and.push({
      OR: [
        { nameAr: { contains: q, mode: "insensitive" } },
        { nameEn: { contains: q, mode: "insensitive" } },
        { shortAr: { contains: q, mode: "insensitive" } },
        { shortEn: { contains: q, mode: "insensitive" } },
        { keywords: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (and.length) where.AND = and;

  const sort = f.sort ?? (f.category === "best-sellers" ? "best" : f.category === "new-arrivals" ? "newest" : "featured");
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "best"
      ? [{ soldCount: "desc" }]
      : sort === "newest"
        ? [{ createdAt: "desc" }]
        : sort === "featured"
          ? [{ featured: "desc" }, { soldCount: "desc" }]
          : [];

  const rows = await prisma.product.findMany({ where, orderBy, include: productInclude });
  let views = rows.map((r) => toView(r, locale));
  if (f.sale) views = views.filter((v) => v.salePrice != null && v.salePrice < v.price);
  // Price sort uses the effective (sale-aware) price, so it is done here.
  if (sort === "priceAsc") views.sort((a, b) => a.effectivePrice - b.effectivePrice);
  if (sort === "priceDesc") views.sort((a, b) => b.effectivePrice - a.effectivePrice);
  return views;
}

export const getProduct = cache(async (slug: string, locale: Locale) => {
  const row = await prisma.product.findFirst({ where: { slug, active: true }, include: productInclude });
  return row ? toView(row, locale) : null;
});

export const getCategories = cache(async () =>
  prisma.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }),
);

export const getCategory = cache(async (slug: string) =>
  prisma.category.findFirst({ where: { slug, visible: true } }),
);
