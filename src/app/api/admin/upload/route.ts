import { NextResponse } from "next/server";
import { getAdmin, can } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";

export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if (!can(admin.role, "products") && !can(admin.role, "marketing") && !can(admin.role, "settings")) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File).slice(0, 12);
  if (!files.length) return NextResponse.json({ error: "لم يتم اختيار صور" }, { status: 400 });
  try {
    const urls = [];
    for (const f of files) urls.push(await saveImage(f));
    return NextResponse.json({ urls });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "تعذر رفع الصورة" }, { status: 400 });
  }
}
