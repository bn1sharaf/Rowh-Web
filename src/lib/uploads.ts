import "server-only";
import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { put } from "@vercel/blob";

/**
 * Where uploaded images go:
 * - On Vercel (BLOB_READ_WRITE_TOKEN set by connecting a Blob store): Vercel Blob, because
 *   Vercel's own disk is wiped on every deploy.
 * - Elsewhere: a folder outside the code (UPLOAD_DIR), served by /uploads/[...path].
 */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");
const MAX_BYTES = 12 * 1024 * 1024;
/** Image URLs the dashboard may save: bundled files, local uploads, or this store's Vercel Blob files. */
export const IMAGE_URL_RE = /^(\/(uploads|products|brand)\/|https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/)/;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"];

/** Validates, resizes (max 1800px), strips metadata and re-encodes to WebP. Returns the public URL. */
export async function saveImage(file: File) {
  if (!OK_TYPES.includes(file.type)) throw new Error("نوع الملف غير مدعوم. استخدمي JPG أو PNG أو WebP.");
  if (file.size > MAX_BYTES) throw new Error("حجم الصورة أكبر من 12 ميجابايت.");
  const buf = Buffer.from(await file.arrayBuffer());
  let out: Buffer;
  try {
    out = await sharp(buf, { failOn: "error" }).rotate().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    throw new Error("تعذّر قراءة الصورة. جرّبي ملفاً آخر.");
  }
  const d = new Date();
  const sub = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  const name = `${randomBytes(8).toString("hex")}.webp`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${sub}/${name}`, out, { access: "public", contentType: "image/webp", addRandomSuffix: false });
    return blob.url;
  }
  if (process.env.VERCEL) throw new Error("رفع الصور يحتاج ربط Vercel Blob بالمشروع.");
  await mkdir(path.join(UPLOAD_DIR, sub), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, sub, name), out);
  return `/uploads/${sub}/${name}`;
}
