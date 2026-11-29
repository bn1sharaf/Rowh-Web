// Edge-safe session helpers, shared by middleware and server code.
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "rowh_admin";
export const SESSION_TTL = 60 * 60 * 12; // 12 hours

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters");
  return new TextEncoder().encode(s);
}

/** sub = admin id, pv = fingerprint of the password hash (changing the password ends old sessions). */
export type SessionPayload = { sub: string; pv: string };

export async function signSession(p: SessionPayload) {
  return new SignJWT(p).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${SESSION_TTL}s`).sign(key());
}

export async function verifySession(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.pv !== "string") return null;
    return { sub: payload.sub, pv: payload.pv };
  } catch {
    return null;
  }
}
