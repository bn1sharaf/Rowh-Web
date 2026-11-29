"use client";

import { useRef, useState } from "react";

/** Uploads one or more images to /api/admin/upload and returns their URLs. */
export function useImageUpload() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const upload = async (files: FileList | File[]) => {
    setBusy(true);
    setError(null);
    const urls: string[] = [];
    try {
      for (const f of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", f);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.url) throw new Error(json.error || "تعذّر رفع الصورة.");
        urls.push(json.url);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
    return urls;
  };
  return { upload, busy, error };
}

/** Single image field (categories, banners): stores the URL in a hidden input. */
export function SingleImageField({ name, defaultValue, label }: { name: string; defaultValue?: string | null; label: string }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const { upload, busy, error } = useImageUpload();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-4">
        <div className="size-20 shrink-0 overflow-hidden rounded-2xl bg-blush/60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {url && <img src={url} alt="" className="size-full object-cover" />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline min-h-9 px-4 text-xs" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? "جارٍ الرفع…" : url ? "تغيير الصورة" : "رفع صورة"}
          </button>
          {url && (
            <button type="button" className="text-xs text-muted underline" onClick={() => setUrl("")}>
              إزالة
            </button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            if (e.target.files?.length) {
              const [u] = await upload(e.target.files);
              if (u) setUrl(u);
            }
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="mt-1 text-sm text-[#b4424f]">{error}</p>}
    </div>
  );
}
