import { readFile } from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  // Only <year>/<month>/<hex>.webp, so no path traversal is possible.
  if (parts.length !== 3 || !/^\d{4}$/.test(parts[0]) || !/^\d{2}$/.test(parts[1]) || !/^[a-f0-9]{16}\.webp$/.test(parts[2])) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const buf = await readFile(path.join(UPLOAD_DIR, ...parts));
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
