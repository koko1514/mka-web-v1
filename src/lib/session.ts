import type { NextRequest } from "next/server";
import { isDemoMode } from "@/lib/demo";

export const SESSION_COOKIE = "mka_session";
const MAX_AGE = 60 * 60 * 8; // 8 jam

export type StaffRole =
  | "Super Admin"
  | "Sales Representative"
  | "Inventory Manager"
  | "Production Head"
  | "Staff Admin";

type NewSession = { uid: number; demo?: boolean } & (
  | { kind: "staff"; role: StaffRole }
  | { kind: "customer"; partnerId: number | null }
);

export type Session = NewSession & { exp: number };

// Web Crypto dipakai karena middleware berjalan di Edge runtime.
const getKey = () => {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET belum diisi atau kurang dari 32 karakter");
  }
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
};

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const fromBase64Url = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
    c.charCodeAt(0),
  );

export const createSessionToken = async (session: NewSession) => {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ ...session, exp })),
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    await getKey(),
    new TextEncoder().encode(payload),
  );
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
};

export const readSessionToken = async (
  token: string | undefined,
): Promise<Session | null> => {
  if (!token) return null;
  try {
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra !== undefined) return null;
    const valid = await crypto.subtle.verify(
      "HMAC",
      await getKey(),
      fromBase64Url(signature),
      new TextEncoder().encode(payload),
    );
    if (!valid) return null;
    const session = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload)),
    ) as Session;
    // Sesi demo tidak berlaku lagi begitu mode demo dimatikan.
    if (session.demo && !isDemoMode) return null;
    return session.exp > Date.now() / 1000 ? session : null;
  } catch {
    return null;
  }
};

export const getSession = (request: NextRequest) =>
  readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};
