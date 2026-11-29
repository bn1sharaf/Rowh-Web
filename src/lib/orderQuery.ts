import type { Prisma } from "@prisma/client";
import { normalizePhone } from "./format";

export type OrderFilters = { q?: string; status?: string; from?: string; to?: string; page?: string };

export function orderWhere(f: OrderFilters): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = {};
  if (f.status) where.status = f.status;
  if (f.q) {
    const q = f.q.trim();
    const phone = normalizePhone(q);
    where.OR = [{ number: { contains: q.toUpperCase() } }, { customerName: { contains: q } }, { phone: { contains: phone ?? (q.replace(/\D/g, "") || q) } }];
  }
  if (f.from || f.to) {
    where.createdAt = {};
    if (f.from) where.createdAt.gte = new Date(f.from + "T00:00:00");
    if (f.to) where.createdAt.lte = new Date(f.to + "T23:59:59");
  }
  return where;
}
