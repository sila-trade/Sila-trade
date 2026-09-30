import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export type Workspace = "company" | "gov" | "admin";
export type Session = { user: string; ws?: Workspace; exp: number };

const COOKIE = "sanad_session";
const MAX_AGE_S = 60 * 60 * 8; // 8 hours

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV !== "production") return "dev-only-secret-change-me-0123456789abcdef";
  throw new Error("SESSION_SECRET must be set (32+ chars) in production");
}

function sign(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

export function encodeSession(s: Session): string {
  const body = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function decodeSession(token: string | undefined): Session | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString()) as Session;
    if (typeof s.exp !== "number" || s.exp < Date.now()) return null;
    return s;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  return decodeSession((await cookies()).get(COOKIE)?.value);
}

export async function writeSession(s: Omit<Session, "exp">) {
  const exp = Date.now() + MAX_AGE_S * 1000;
  (await cookies()).set(COOKIE, encodeSession({ ...s, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export const SESSION_COOKIE = COOKIE;

/** Constant-time comparison of the submitted credentials with the configured demo account. */
export function checkCredentials(user: string, pass: string): boolean {
  const U = process.env.DEMO_USERNAME ?? "";
  const P = process.env.DEMO_PASSWORD ?? "";
  if (!U || !P) return false;
  const eq = (a: string, b: string) => {
    const x = createHmac("sha256", "cmp").update(a).digest();
    const y = createHmac("sha256", "cmp").update(b).digest();
    return timingSafeEqual(x, y);
  };
  return eq(user, U) && eq(pass, P);
}
