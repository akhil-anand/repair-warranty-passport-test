import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookie = "passport-owner";
const duration = 8 * 60 * 60;

export function matches(left: string, right: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(left), hash(right));
}

export function configured() {
  return (process.env.PASSPORT_OWNER_PASSWORD?.length ?? 0) >= 16;
}

function sign(expiry: string) {
  return createHmac("sha256", process.env.PASSPORT_OWNER_PASSWORD!).update("passport-session:" + expiry).digest("base64url");
}

export async function isOwner() {

  const token = (await cookies()).get(cookie)?.value;
  if (!configured() || !token) return false;
  const [expiry, signature] = token.split(".");
  return Boolean(signature && /^\d+$/.test(expiry) && Number(expiry) > Date.now() && matches(signature, sign(expiry)));
}

export async function startSession() {
  const expiry = String(Date.now() + duration * 1000);
  (await cookies()).set(cookie, expiry + "." + sign(expiry), {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: duration,
    secure: process.env.PASSPORT_URL?.startsWith("https://") ?? process.env.NODE_ENV === "production",
  });
}

export async function endSession() {
  (await cookies()).delete(cookie);
}
