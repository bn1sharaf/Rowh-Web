import "server-only";
import { createHash } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "./db";
import { siteUrl } from "./seo";
import { can, type Permission, type Role } from "./permissions";
import { SESSION_COOKIE, SESSION_TTL, signSession, verifySession } from "./session";

export type Admin = { id: string; name: string; email: string; role: Role };

const fingerprint = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 16);

export async function createSession(user: { id: string; passwordHash: string }) {
  const token = await signSession({ sub: user.id, pv: fingerprint(user.passwordHash) });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    // Secure cookies need HTTPS; follow the configured site URL so local `next start` over http still works.
    secure: siteUrl().startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in, active admin, or null. Re-checked against the database on every request. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const u = await prisma.adminUser.findUnique({ where: { id: s.sub } });
  if (!u || !u.active || fingerprint(u.passwordHash) !== s.pv) return null;
  return { id: u.id, name: u.name, email: u.email, role: u.role as Role };
});

/** For pages: redirect to login when signed out, to the overview when not allowed. */
export async function requirePage(p: Permission): Promise<Admin> {
  const a = await getAdmin();
  if (!a) redirect("/admin/login");
  if (!can(a.role, p)) redirect("/admin?denied=1");
  return a;
}

/** For server actions and API routes: throw instead of redirecting. */
export async function requireAction(p: Permission): Promise<Admin> {
  const a = await getAdmin();
  if (!a) throw new Error("UNAUTHORIZED");
  if (!can(a.role, p)) throw new Error("FORBIDDEN");
  return a;
}
