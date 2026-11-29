import Link from "next/link";
import { db } from "@/lib/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { Coupons, Banners, Testimonials } from "./Managers";

export const metadata = { title: "التسويق" };

export default async function Marketing({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requirePage("marketing");
  const tab = (await searchParams).tab ?? "coupons";
  const tabs = [["coupons", "أكواد الخصم"], ["banners", "بانرات الرئيسية"], ["testimonials", "تقييمات العملاء"]];
  return (
    <>
      <PageHeader title="التسويق" description="الخصومات والبانرات والتقييمات التي تظهر في المتجر. لتمييز منتج استخدمي النجمة في صفحة المنتجات." />
      <div className="mb-6 flex gap-1 rounded-xl bg-white p-1 ring-1 ring-sand-200 sm:inline-flex">
        {tabs.map(([k, l]) => <Link key={k} href={`?tab=${k}`} className={`flex-1 rounded-lg px-4 py-2 text-center text-sm ${tab === k ? "bg-plum-700 text-white" : "text-ink-soft hover:bg-sand"}`}>{l}</Link>)}
      </div>
      {tab === "coupons" && <Coupons rows={(await db.coupon.findMany({ orderBy: { createdAt: "desc" } })).map((c) => ({ ...c, expiresAt: c.expiresAt?.toISOString().slice(0, 10) ?? null, createdAt: undefined }))} />}
      {tab === "banners" && <Banners rows={await db.banner.findMany({ where: { placement: "PROMO" }, orderBy: { sortOrder: "asc" }, select: { id: true, title: true, subtitle: true, image: true, link: true, ctaLabel: true, active: true, sortOrder: true } })} />}
      {tab === "testimonials" && <Testimonials rows={await db.testimonial.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, city: true, body: true, rating: true, active: true, sortOrder: true } })} />}
    </>
  );
}
