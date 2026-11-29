import Link from "next/link";
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory p-6 text-center">
      <h1 className="font-display text-3xl text-plum-800">لم نجد هذه الصفحة</h1>
      <Link href="/" className="btn-primary mt-6">الصفحة الرئيسية</Link>
    </div>
  );
}
