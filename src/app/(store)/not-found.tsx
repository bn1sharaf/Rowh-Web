import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <div className="arch grid h-40 w-32 place-items-center bg-sand font-latin text-4xl text-plum-300">404</div>
      <h1 className="mt-8 font-display text-3xl text-plum-800">لم نجد هذه الصفحة</h1>
      <p className="mt-2 text-ink-soft">ربما انتقلت القطعة أو تغير الرابط.</p>
      <div className="mt-6 flex gap-3"><Link href="/" className="btn-primary">الصفحة الرئيسية</Link><Link href="/shop" className="btn-outline">تصفحي المتجر</Link></div>
    </div>
  );
}
