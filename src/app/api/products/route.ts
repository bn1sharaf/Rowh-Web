import { NextResponse } from "next/server";
import { findProducts, availableStock, type Sort } from "@/lib/catalog";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const limit = Math.min(48, Number(u.searchParams.get("limit")) || 24);
  const rows = await findProducts({
    q: u.searchParams.get("q")?.slice(0, 60) || undefined,
    category: u.searchParams.get("category") || undefined,
    sort: (u.searchParams.get("sort") as Sort) || undefined,
    limit,
  });
  return NextResponse.json({
    products: rows.map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price, salePrice: p.salePrice && p.salePrice < p.price ? p.salePrice : null, image: p.images[0]?.url ?? null, embroideryEnabled: p.embroideryEnabled, inStock: availableStock(p) > 0 })),
  });
}
