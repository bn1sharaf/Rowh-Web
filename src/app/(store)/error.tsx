"use client";
export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <h1 className="font-display text-3xl text-plum-800">حدث خلل بسيط</h1>
      <p className="mt-2 text-ink-soft">حاولي مرة أخرى، وإن تكرر راسلينا عبر واتساب.</p>
      <button onClick={reset} className="btn-primary mt-6">إعادة المحاولة</button>
    </div>
  );
}
