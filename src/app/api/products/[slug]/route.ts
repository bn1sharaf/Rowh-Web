import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = await db.product.findFirst({
    where: { slug: decodeURIComponent((await params).slug), active: true },
    select: { id: true, slug: true, name: true, shortDescription: true, description: true, price: true, salePrice: true, stock: true, embroideryEnabled: true, embroideryPrice: true, embroideryMaxLength: true, prepDays: true, images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" } }, variants: { where: { active: true }, select: { id: true, name: true, colorHex: true, priceDelta: true, stock: true } }, categories: { select: { slug: true, name: true } } },
  });
  if (!p) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ product: p });
}
