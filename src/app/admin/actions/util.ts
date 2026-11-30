import "server-only";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/components/admin/forms";

export function fail(e: unknown): ActionResult {
  const m = (e as Error)?.message || "";
  if (m === "UNAUTHORIZED") return { ok: false, error: "انتهت الجلسة، سجّلي الدخول مجدداً.", at: Date.now() };
  if (m === "FORBIDDEN") return { ok: false, error: "ليست لديك صلاحية لهذا الإجراء.", at: Date.now() };
  if (/Unique constraint/i.test(m)) return { ok: false, error: "هذه القيمة مستخدمة مسبقاً (الرابط أو الرمز أو SKU أو البريد).", at: Date.now() };
  if (m && !/prisma|invocation/i.test(m)) return { ok: false, error: m, at: Date.now() };
  console.error(e);
  return { ok: false, error: "حدث خطأ غير متوقع. حاولي مرة أخرى.", at: Date.now() };
}
export const ok = (message?: string, redirect?: string): ActionResult => ({ ok: true, message, redirect, at: Date.now() });
/** Storefront pages read from the database on each request, but cached layouts and sitemaps are refreshed here. */
export const refreshStore = () => revalidatePath("/", "layout");
export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export function int(fd: FormData, k: string, d: number | null = 0): number | null {
  const v = str(fd, k);
  if (v === "") return d;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error("قيمة رقمية غير صحيحة.");
  return Math.round(n);
}
/** SAR amount typed in the form -> halalas. */
export function sar(fd: FormData, k: string, d: number | null = 0): number | null {
  const v = str(fd, k).replace(/[٠-٩]/g, (x) => String("٠١٢٣٤٥٦٧٨٩".indexOf(x)));
  if (v === "") return d;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error("المبلغ غير صحيح.");
  return Math.round(n * 100);
}
export function slugify(v: string) {
  return v
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
