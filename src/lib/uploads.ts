import "server-only";
import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

/** Uploaded images live outside the code folder so redeploys keep them. Served by /uploads/[...path]. */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");
const MAX_BYTES = 12 * 1024 * 1024;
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
  await mkdir(path.join(UPLOAD_DIR, sub), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, sub, name), out);
  return `/uploads/${sub}/${name}`;
}
