"use client";

import { useRouter } from "next/navigation";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from "react";

const PendingCtx = createContext(false);

export type ActionResult = { ok: boolean; error?: string; message?: string; redirect?: string; at?: number };
export type FormAction = (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>;

/** A form bound to a server action, with an inline result message and optional redirect. */
export function ActionForm({
  action,
  children,
  className = "",
  resetOnSuccess = false,
  confirm,
  id,
}: {
  action: FormAction;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  confirm?: string;
  id?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state) return;
    if (state.ok && state.redirect) router.push(state.redirect);
    else if (state.ok) {
      router.refresh();
      if (resetOnSuccess) ref.current?.reset();
    }
  }, [state, router, resetOnSuccess]);
  return (
    <form
      id={id}
      ref={ref}
      className={className}
      aria-busy={pending}
      onSubmit={(e) => {
        // Submitted manually (not via the action prop) so React doesn't clear what was typed when the save fails.
        e.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      <PendingCtx.Provider value={pending}>{children}</PendingCtx.Provider>
      <FormMessage state={state} />
    </form>
  );
}

export function FormMessage({ state }: { state: ActionResult | null }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state]);
  if (!state || (!state.error && !state.message)) return null;
  return (
    <p ref={ref} key={state.at} role={state.ok ? "status" : "alert"} className={`mt-3 rounded-xl px-4 py-2.5 text-sm ${state.ok ? "bg-[#e4ebdc] text-sage" : "bg-[#b4424f]/10 text-[#8e2a36]"}`}>
      {state.ok ? state.message : state.error}
    </p>
  );
}

export function SubmitButton({ children, className = "btn btn-primary", pendingText = "جارٍ الحفظ…" }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const pending = useContext(PendingCtx);
  return (
    <button className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

type FieldProps = {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  hint?: string;
  required?: boolean;
  dir?: "ltr" | "rtl";
  textarea?: boolean;
  rows?: number;
  placeholder?: string;
  step?: string;
  min?: number;
  className?: string;
};

export function Field({ label, name, defaultValue, type = "text", hint, required, dir, textarea, rows = 3, placeholder, step, min, className = "" }: FieldProps) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm text-muted">
        {label}
        {required && <span className="text-[#b4424f]"> *</span>}
      </label>
      {textarea ? (
        <textarea id={id} name={name} defaultValue={defaultValue ?? ""} rows={rows} required={required} dir={dir} placeholder={placeholder} className="field min-h-0 resize-y" />
      ) : (
        <input id={id} name={name} type={type} defaultValue={defaultValue ?? ""} required={required} dir={dir} placeholder={placeholder} step={step} min={min} className="field" />
      )}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Check({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 size-4 accent-plum-800" />
      <span>
        <span className="text-sm">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}
