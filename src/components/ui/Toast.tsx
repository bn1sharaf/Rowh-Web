"use client";
import { createContext, useCallback, useContext, useState } from "react";

type Toast = { id: number; title: string; body?: string; tone?: "ok" | "error" | "info" };
const Ctx = createContext<(t: Omit<Toast, "id">) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 3800);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`pointer-events-auto flex w-full max-w-sm animate-toast items-start gap-3 rounded-2xl px-4 py-3 shadow-lift ring-1 ${t.tone === "error" ? "bg-white ring-red-200" : "bg-plum-900 text-white ring-plum-800"}`}>
            <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${t.tone === "error" ? "bg-red-50 text-red-600" : "bg-gold text-white"}`}>{t.tone === "error" ? "!" : "✓"}</span>
            <div className="min-w-0">
              <p className={`text-sm font-medium ${t.tone === "error" ? "text-red-700" : ""}`}>{t.title}</p>
              {t.body && <p className={`mt-0.5 text-[13px] ${t.tone === "error" ? "text-ink-soft" : "text-white/75"}`}>{t.body}</p>}
            </div>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
