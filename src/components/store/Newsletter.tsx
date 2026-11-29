"use client";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";

export function Newsletter({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const r = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
          const j = await r.json();
          if (!r.ok) throw new Error(j.error);
          toast({ title: "تم الاشتراك", body: "ستصلك رسائلنا القادمة على بريدك." });
          setEmail("");
        } catch (err) {
          toast({ title: "تعذر الاشتراك", body: (err as Error).message || "تأكدي من البريد وحاولي مرة أخرى.", tone: "error" });
        }
        setBusy(false);
      }}
    >
      <label className="sr-only" htmlFor={dark ? "nl-f" : "nl"}>البريد الإلكتروني</label>
      <input id={dark ? "nl-f" : "nl"} required type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={`min-w-0 flex-1 rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 ${dark ? "border border-white/15 bg-white/5 text-white placeholder:text-white/40 focus:ring-gold/50" : "border border-sand-300 bg-white focus:ring-plum-200"}`} />
      <button disabled={busy} className={dark ? "btn-gold px-5 py-3 text-sm" : "btn-primary px-5 py-3 text-sm"}>{busy ? "…" : "اشتركي"}</button>
    </form>
  );
}
