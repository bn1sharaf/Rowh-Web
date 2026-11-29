"use client";
import { useEffect } from "react";

/** Opens WhatsApp once, right after the order is placed. Popup blockers may stop it; the button stays as the fallback. */
export function WhatsAppAutoOpen({ number, url }: { number: string; url: string }) {
  useEffect(() => {
    const key = `rowh_wa_opened_${number}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    const t = setTimeout(() => {
      const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
      if (isMobile) window.location.href = url;
      else window.open(url, "_blank", "noopener");
    }, 1200);
    return () => clearTimeout(t);
  }, [number, url]);
  return null;
}
