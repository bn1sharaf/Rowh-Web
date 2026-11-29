"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";

export type Img = { url: string; alt: string };

export async function uploadFiles(files: FileList | File[]) {
  const fd = new FormData();
  Array.from(files).forEach((f) => fd.append("files", f));
  const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "تعذر رفع الصور");
  return j.urls as string[];
}

export function ImageUploader({ value, onChange, multiple = true, withAlt = true }: { value: Img[]; onChange: (v: Img[]) => void; multiple?: boolean; withAlt?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const urls = await uploadFiles(files);
      onChange(multiple ? [...value, ...urls.map((url) => ({ url, alt: "" }))] : [{ url: urls[0], alt: value[0]?.alt ?? "" }]);
    } catch (e) {
      toast({ title: "تعذر الرفع", body: (e as Error).message, tone: "error" });
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }
  const move = (from: number, to: number) => {
    const n = [...value];
    const [x] = n.splice(from, 1);
    n.splice(to, 0, x);
    onChange(n);
  };

  return (
    <div>
      <div className={`grid gap-3 ${multiple ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "grid-cols-1 max-w-[220px]"}`}>
        {value.map((im, i) => (
          <div key={im.url + i} draggable={multiple} onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => drag !== null && drag !== i && move(drag, i)} className="group rounded-xl border border-sand-200 bg-white p-1.5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-sand">
              <Image src={im.url} alt={im.alt} fill sizes="200px" className="object-cover" />
              {i === 0 && multiple && <span className="absolute right-1.5 top-1.5 rounded-full bg-plum-700 px-2 py-0.5 text-[10px] text-white">الرئيسية</span>}
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between opacity-0 transition group-hover:opacity-100">
                <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="grid h-7 w-7 place-items-center rounded-full bg-white/95 text-red-600 shadow" aria-label="حذف الصورة"><Icon name="trash" className="h-3.5 w-3.5" /></button>
                {multiple && (
                  <span className="flex gap-1">
                    {i > 0 && <button type="button" onClick={() => move(i, i - 1)} className="grid h-7 w-7 place-items-center rounded-full bg-white/95 shadow" aria-label="تقديم"><Icon name="arrowR" className="h-3.5 w-3.5" /></button>}
                    {i < value.length - 1 && <button type="button" onClick={() => move(i, i + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-white/95 shadow" aria-label="تأخير"><Icon name="arrow" className="h-3.5 w-3.5" /></button>}
                  </span>
                )}
              </div>
            </div>
            {withAlt && <input value={im.alt} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} placeholder="وصف الصورة (Alt) لمحركات البحث" className="mt-1.5 w-full rounded-md border border-sand-200 px-2 py-1 text-xs focus:border-plum-400 focus:outline-none" />}
          </div>
        ))}
        {(multiple || value.length === 0) && (
          <button type="button" disabled={busy} onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => (e.preventDefault(), add(e.dataTransfer.files))} className="grid aspect-[3/4] place-items-center rounded-xl border-2 border-dashed border-sand-300 bg-ivory text-ink-muted transition hover:border-plum-300 hover:text-plum-700">
            <span className="text-center text-xs">{busy ? <span className="mx-auto mb-2 block h-6 w-6 animate-spin rounded-full border-2 border-plum-200 border-t-plum-700" /> : <Icon name="image" className="mx-auto mb-2 h-7 w-7" />}{busy ? "جارٍ الرفع…" : "اسحبي الصور هنا أو اضغطي"}</span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" multiple={multiple} hidden onChange={(e) => add(e.target.files)} />
      <p className="mt-2 text-xs text-ink-muted">JPG أو PNG أو WebP حتى 12 ميجابايت. تُضغط الصور تلقائياً لسرعة التحميل.{multiple && " اسحبي الصور لإعادة ترتيبها، والأولى هي الصورة الرئيسية."}</p>
    </div>
  );
}
