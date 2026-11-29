import "server-only";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/components/admin/forms";

export function fail(e: unknown): ActionResult {
  const m = (e as Error)?.message || "";
  if (m === "UNAUTHORIZED") return { ok: false, error: "انتهت الجلسة، سجلي الدخول مجدداً" };
  if (m === "FORBIDDEN") return { ok: false, error: "ليست لديك صلاحية لهذا الإجراء" };
  if (/Unique constraint/i.test(m)) return { ok: false, error: "القيمة مستخدمة مسبقاً (الرابط أو الرمز أو SKU)" };
  if (m && !/prisma|invocation/i.test(m)) return { ok: false, error: m };
  console.error(e);
  return { ok: false, error: "حدث خطأ غير متوقع" };
}
export const ok = (message?: string, redirect?: string): ActionResult => ({ ok: true, message, redirect, at: Date.now() });
export const refreshStore = () => revalidatePath("/", "layout");
export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const numOr = (fd: FormData, k: string, d: number | null = 0) => {
  const v = str(fd, k);
  if (v === "") return d;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error("قيمة رقمية غير صحيحة");
  return n;
};
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
