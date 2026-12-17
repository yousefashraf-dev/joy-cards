import { createHmac, timingSafeEqual } from "crypto";

/**
 * Server-side admin authentication helpers.
 *
 * The admin password and session secret are read from environment variables only
 * (never bundled into the client). Sessions are signed, HttpOnly cookies.
 */
export const ADMIN_SESSION_COOKIE = "gotap_admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "";
}

function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  if (secret) return secret;
  const pass = adminPassword();
  return pass ? `${pass}:gotap-session` : "";
}

export function isAdminConfigured(): boolean {
  return !!adminPassword() && !!sessionSecret();
}

export function verifyAdminPassword(input: string): boolean {
  const expected = adminPassword();
  if (!expected || typeof input !== "string" || !input) return false;
  const a = createHmac("sha256", "gotap-admin-compare").update(input).digest();
  const b = createHmac("sha256", "gotap-admin-compare").update(expected).digest();
  return timingSafeEqual(a, b);
}

function signPayload(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

function verifySignedPayload(payload: string, signature: string | undefined): boolean {
  if (!signature || !sessionSecret()) return false;
  const expected = signPayload(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function createScopedToken(scope: string, ttlSeconds: number): string {
  if (!sessionSecret()) return "";
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${scope}|${exp}`;
  return `${Buffer.from(payload).toString("base64url")}.${signPayload(payload)}`;
}

export function verifyScopedToken(scope: string, token: string | undefined | null): boolean {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const encoded = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  let payload: string;
  try {
    payload = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return false;
  }
  const [tokenScope, expRaw] = payload.split("|");
  if (tokenScope !== scope) return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  return verifySignedPayload(payload, signature);
}

export function createAdminSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE;
  const payload = `admin|${exp}`;
  return `${Buffer.from(payload).toString("base64url")}.${signPayload(payload)}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  return verifyScopedToken("admin", token);
}

export function readCookie(request: Request, name: string): string | undefined {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      const value = part.slice(eq + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return undefined;
}

export function isAdminRequest(request: Request): boolean {
  return verifyAdminSessionToken(readCookie(request, ADMIN_SESSION_COOKIE));
}

export function isMenuRequestAuthorized(request: Request, menuId: string): boolean {
  if (isAdminRequest(request)) return true;
  const token = readCookie(request, `gotap_menu_${menuId}`);
  return verifyScopedToken(`menu:${menuId}`, token);
}

export function adminCookieOptions(maxAge: number, httpOnly = true) {
  return {
    httpOnly,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
