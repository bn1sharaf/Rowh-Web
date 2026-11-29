"use client";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { abtnPrimary } from "./ui";

export type ActionResult = { ok: boolean; message?: string; error?: string; redirect?: string; at?: number };

export function Submit({ children, className = abtnPrimary, pendingText = "جارٍ الحفظ…" }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" /> {pendingText}</> : children}
    </button>
  );
}

/** Form bound to a server action that returns ActionResult; shows toasts and follows redirects. */
export function ActionForm({ action, children, className, resetOnSuccess, confirm, onSuccess }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>; children: React.ReactNode; className?: string; resetOnSuccess?: boolean; confirm?: string; onSuccess?: () => void }) {
  const [state, formAction] = useActionState(action, null);
  const toast = useToast();
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      if (state.message) toast({ title: state.message });
      if (resetOnSuccess) ref.current?.reset();
      onSuccess?.();
      if (state.redirect) router.push(state.redirect);
      else router.refresh();
    } else toast({ title: "لم يتم الحفظ", body: state.error, tone: "error" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return (
    <form ref={ref} action={formAction} className={className} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {children}
    </form>
  );
}
