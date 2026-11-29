import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const cats = await db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" }, select: { slug: true, name: true, description: true, image: true, _count: { select: { products: { where: { active: true } } } } } });
  return NextResponse.json({ categories: cats.map(({ _count, ...c }) => ({ ...c, productCount: _count.products })) });
}
