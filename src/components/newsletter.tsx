"use client";

import { useState, useTransition } from "react";
import { subscribeAction } from "@/app/actions";
import { useLocale } from "./providers";

export function Newsletter() {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const [pending, start] = useTransition();
  return (
    <div>
    <form
      className="mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await subscribeAction(email);
          setState(r.ok ? "done" : "error");
          if (r.ok) setEmail("");
        });
      }}
    >
      <label className="sr-only" htmlFor="nl-email">
        {t.home.newsPlaceholder}
      </label>
      <input
        id="nl-email"
        type="email"
        required
        dir="ltr"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setState("idle");
        }}
        placeholder={t.home.newsPlaceholder}
        className="field flex-1 rounded-full text-start"
        aria-invalid={state === "error"}
        aria-describedby="nl-msg"
      />
      <button className="btn btn-primary" disabled={pending}>
        {t.home.newsCta}
      </button>
    </form>
      <p id="nl-msg" role="status" className={`mt-3 min-h-6 text-sm ${state === "error" ? "text-[#b4424f]" : "text-sage"}`}>
        {state === "done" ? t.home.newsDone : state === "error" ? t.home.newsError : ""}
      </p>
    </div>
  );
}
