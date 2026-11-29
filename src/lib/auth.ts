import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "crypto";
import { db } from "./db";
import { SESSION_COOKIE, SESSION_TTL, signSession, verifySession } from "./session";
import { PERMISSIONS, type Role } from "./constants";

export const passwordVersion = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 16);

export async function createSession(user: { id: string; role: string; passwordHash: string }) {
  const token = await signSession({ sub: user.id, role: user.role, pv: passwordVersion(user.passwordHash) });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getAdmin() {
  const payload = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const user = await db.adminUser.findUnique({ where: { id: payload.sub } });
  if (!user || !user.active || passwordVersion(user.passwordHash) !== payload.pv) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role as Role };
}

export function can(role: Role, perm: keyof typeof PERMISSIONS) {
  return PERMISSIONS[perm]?.includes(role) ?? false;
}

/** For pages: redirects to login (or dashboard) when not allowed. */
export async function requirePage(perm: keyof typeof PERMISSIONS) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (!can(admin.role, perm)) redirect("/admin?denied=1");
  return admin;
}

/** For server actions and API routes: throws when not allowed. */
export async function requireAction(perm: keyof typeof PERMISSIONS) {
  const admin = await getAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  if (!can(admin.role, perm)) throw new Error("FORBIDDEN");
  return admin;
}
