"use client";
export function PrintButton() {
  return <button onClick={() => window.print()} className="rounded-xl bg-plum-700 px-5 py-2.5 text-sm text-white hover:bg-plum-800">طباعة / حفظ PDF</button>;
}
