import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "erp_admin";
const TTL = 8 * 3600;

export const adminReady = () =>
  (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;

const sign = (v: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(v).digest("base64url");

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const passwordMatches = (p: string) => adminReady() && same(p, process.env.ADMIN_PASSWORD!);

export function newSession() {
  const exp = String(Math.floor(Date.now() / 1000) + TTL);
  return { value: `${exp}.${sign(exp)}`, maxAge: TTL };
}

export async function isAdmin() {
  if (!adminReady()) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!sig && Number(exp) > Date.now() / 1000 && same(sig, sign(exp));
}

/** Csak a saját oldalról érkező módosító kéréseket engedi. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try { return !!origin && new URL(origin).host === host; } catch { return false; }
}

export function clientKey(req: Request) {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return createHmac("sha256", process.env.SESSION_SECRET || "erp").update(ip).digest("hex").slice(0, 24);
}
