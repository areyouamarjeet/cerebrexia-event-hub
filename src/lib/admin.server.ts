import { useSession, setResponseHeader, getRequest } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";
export async function adminSession() {
  const secret = process.env['ADMIN_SESSION_SECRET'];
  if (!secret) throw new Error("Admin access is not configured");
  setResponseHeader("Cache-Control", "no-store");
  return useSession<{ unlocked?: boolean }>({ name: "festival-admin", password: secret, maxAge: 60 * 60 * 2, cookie: { httpOnly: true, secure: true, sameSite: "strict", path: "/" } });
}
export async function requireAdmin() { const session = await adminSession(); if (!session.data.unlocked) throw new Error("Admin password required"); return session; }
export function passwordMatches(input: string, expected: string) { return timingSafeEqual(createHash("sha256").update(input).digest(), createHash("sha256").update(expected).digest()); }
export function loginAttemptKey(secret: string) { const request = getRequest(); const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"; return createHash("sha256").update(`${secret}:${ip}`).digest("hex"); }
