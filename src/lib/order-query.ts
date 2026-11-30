import type { Prisma } from "@prisma/client";
import { isStatus } from "./order-status";

export type OrderFilters = { q?: string; status?: string; from?: string; to?: string };

/** Shared by the orders list and the CSV export, so both show the same orders. */
export function orderWhere(f: OrderFilters): Prisma.OrderWhereInput {
  const and: Prisma.OrderWhereInput[] = [];
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    and.push({
      OR: [
        { number: { contains: q.toUpperCase() } },
        { customerName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        ...(digits.length >= 4 ? [{ phone: { contains: digits.replace(/^0/, "") } }] : []),
      ],
    });
  }
  if (isStatus(f.status)) and.push({ status: f.status });
  if (f.from && /^\d{4}-\d{2}-\d{2}$/.test(f.from)) and.push({ createdAt: { gte: new Date(`${f.from}T00:00:00+03:00`) } });
  if (f.to && /^\d{4}-\d{2}-\d{2}$/.test(f.to)) and.push({ createdAt: { lte: new Date(`${f.to}T23:59:59+03:00`) } });
  return and.length ? { AND: and } : {};
}
