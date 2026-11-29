import { requireAction } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { saveImage } from "@/lib/uploads";

export async function POST(req: Request) {
  let admin;
  try {
    admin = await requireAction("products.manage").catch(() => requireAction("marketing.manage"));
  } catch (e) {
    return Response.json({ error: "ليست لديك صلاحية لرفع الصور." }, { status: (e as Error).message === "FORBIDDEN" ? 403 : 401 });
  }
  if (!rateLimit(`upload:${admin.id}`, 60, 10 * 60_000)) return Response.json({ error: "رفعتِ صوراً كثيرة، انتظري قليلاً." }, { status: 429 });
  const fd = await req.formData();
  const file = fd.get("file");
  if (!(file instanceof File)) return Response.json({ error: "اختاري صورة." }, { status: 400 });
  try {
    return Response.json({ url: await saveImage(file) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
