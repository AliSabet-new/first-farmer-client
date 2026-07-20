import { NextRequest, NextResponse } from "next/server";

import { API_URL } from "@/constants";
import {
  AUTH_BACKLINK_PARAM,
  sanitizeReturnPath,
} from "@/lib/auth-intent.utils";

const resolveApiBase = (req?: NextRequest) => {
  const configured =
    process.env.API_SERVER_URL?.replace(/\/$/, "") ??
    API_URL?.replace(/\/$/, "") ??
    "";

  if (configured.startsWith("http")) return configured;
  if (configured.startsWith("/") && req) {
    return `${req.nextUrl.origin}${configured}`;
  }

  return configured;
};

/** Same-origin API base for middleware (matches browser `credentials: include` via Next rewrite). */
export const resolveMiddlewareApiBase = (req: NextRequest): string | null => {
  const publicApi = API_URL?.replace(/\/$/, "") ?? "";
  if (publicApi.startsWith("/")) {
    return `${req.nextUrl.origin}${publicApi}`;
  }

  const configured = resolveApiBase(req);
  if (!configured) return null;
  if (configured.startsWith("http")) return configured;
  if (configured.startsWith("/")) {
    return `${req.nextUrl.origin}${configured}`;
  }

  return null;
};

const parseCookieHeader = (header: string): Map<string, string> => {
  const jar = new Map<string, string>();
  for (const chunk of header.split(";")) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    jar.set(trimmed.slice(0, eq).trim(), trimmed.slice(eq + 1).trim());
  }
  return jar;
};

const applySetCookiesToHeader = (header: string, setCookies: string[]): string => {
  const jar = parseCookieHeader(header);
  for (const line of setCookies) {
    const pair = line.split(";")[0] ?? "";
    const eq = pair.indexOf("=");
    if (eq === -1) continue;
    jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
  }
  return Array.from(jar.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
};

const buildForwardCookieHeader = (req: NextRequest, setCookies: string[] = []): string => {
  const refreshName = getRefreshCookieName();
  const refreshValue = getRefreshTokenFromRequest(req);
  let header = req.headers.get("cookie") ?? "";

  if (refreshValue && !header.includes(`${refreshName}=`)) {
    header = [header, `${refreshName}=${encodeURIComponent(refreshValue)}`]
      .filter(Boolean)
      .join("; ");
  }

  if (setCookies.length > 0) {
    header = applySetCookiesToHeader(header, setCookies);
  }

  return header;
};

const extractAccessFromCookieHeader = (cookieHeader: string): string | null => {
  const jar = parseCookieHeader(cookieHeader);
  return jar.get(COOKIES.access) ?? jar.get(COOKIES.legacyAccess) ?? null;
};

export const COOKIES = {
  access: process.env.AUTH_ACCESS_COOKIE_NAME?.trim() || "x-auth-access",
  legacyAccess: "tokens",
} as const;

export const getRefreshCookieName = () =>
  process.env.AUTH_REFRESH_COOKIE_NAME?.trim() || "x-auth-refresh";

export const ROUTES = {
  /** Auth pages for guests only; logged-in users are redirected home by proxy. */
  publicAuth: ["/auth/signin", "/auth/verify"],
  protected: [
    "/profile",
    "/products/new",
    "/land/new",
    "/ads/new",
    "/chats",
    "/chat",
    "/suppliers/apply",
  ],
} as const;

export interface AccessPayload {
  userId: number;
  role: string;
  kind: "access";
  exp?: number;
  iat?: number;
}

export const matchesRoute = (pathname: string, routes: readonly string[]) => {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
};

export const redirectTo = (path: string, req: NextRequest) => {
  return NextResponse.redirect(new URL(path, req.nextUrl));
};

export const getRequestBacklink = (req: NextRequest) => {
  const { pathname, search } = req.nextUrl;
  return `${pathname}${search}`;
};

export const redirectToLogin = (req: NextRequest) => {
  const loginUrl = new URL("/auth/signin", req.nextUrl);
  const backlink = sanitizeReturnPath(getRequestBacklink(req));

  if (backlink) {
    loginUrl.searchParams.set(AUTH_BACKLINK_PARAM, backlink);
  }

  return NextResponse.redirect(loginUrl);
};

export const getBacklinkFromRequest = (req: NextRequest) =>
  sanitizeReturnPath(req.nextUrl.searchParams.get(AUTH_BACKLINK_PARAM));

export const withForwardedSetCookies = (
  response: NextResponse,
  setCookies: string[],
) => {
  for (const line of setCookies) {
    if (line) {
      response.headers.append("Set-Cookie", line);
    }
  }
  return response;
};

const getJwtSecretValue = (): string | null => {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  return secret;
};

type JwtPayload = Record<string, unknown>;

const base64UrlToUint8 = (value: string): Uint8Array => {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const normalized = padded + "=".repeat((4 - (padded.length % 4 || 4)) % 4);
  const binary = atob(normalized);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const constantTimeEqual = (left: Uint8Array, right: Uint8Array) => {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) {
    diff |= left[index] ^ right[index];
  }
  return diff === 0;
};

const verifyHs256Jwt = async (
  token: string,
  secret: string,
): Promise<JwtPayload | null> => {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSignature] = parts;

  try {
    const headerJson = new TextDecoder().decode(
      base64UrlToUint8(encodedHeader),
    );
    const header = JSON.parse(headerJson) as { alg?: string; typ?: string };

    if (header.alg !== "HS256") return null;

    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );

    const data = new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`);
    const signatureBuffer = await crypto.subtle.sign("HMAC", cryptoKey, data);
    const computedSignature = new Uint8Array(signatureBuffer);
    const tokenSignature = base64UrlToUint8(encodedSignature);

    if (!constantTimeEqual(computedSignature, tokenSignature)) {
      return null;
    }

    const payloadJson = new TextDecoder().decode(
      base64UrlToUint8(encodedPayload),
    );
    return JSON.parse(payloadJson) as JwtPayload;
  } catch {
    return null;
  }
};

const ACCESS_REFRESH_SKEW_MS = 60_000;

/** True when the access JWT is past expiry (or within skew) and must be refreshed. */
const isJwtExpiredOrStale = (exp: unknown): boolean => {
  if (typeof exp !== "number" || !Number.isFinite(exp)) return false;
  return exp * 1000 <= Date.now() + ACCESS_REFRESH_SKEW_MS;
};

const buildAccessPayload = (payload: JwtPayload): AccessPayload | null => {
  if (payload.kind !== "access") return null;
  if (isJwtExpiredOrStale(payload.exp)) return null;

  const userId = Number(payload.userId);
  const role = typeof payload.role === "string" ? payload.role : "";
  if (!Number.isFinite(userId) || !role) return null;

  const out: AccessPayload = {
    userId,
    role,
    kind: "access",
  };

  if (typeof payload.exp === "number") out.exp = payload.exp;
  if (typeof payload.iat === "number") out.iat = payload.iat;

  return out;
};

export const verifyAccessJwt = async (
  token: string,
): Promise<AccessPayload | null> => {
  const secret = getJwtSecretValue();
  if (!secret || !token) return null;

  const payload = await verifyHs256Jwt(token, secret);
  if (!payload) return null;
  return buildAccessPayload(payload);
};

const getAccessTokenFromRequest = (req: NextRequest): string | undefined => {
  return (
    req.cookies.get(COOKIES.access)?.value ??
    req.cookies.get(COOKIES.legacyAccess)?.value
  );
};

export const verifyAccessCookie = async (req: NextRequest) => {
  const token = getAccessTokenFromRequest(req);
  if (!token) return null;
  return verifyAccessJwt(token);
};

/** True when access or refresh auth cookies are present (proxy + RSC). */
export const hasAuthSessionCookies = (
  getValue: (name: string) => string | undefined,
): boolean => {
  const refreshName = getRefreshCookieName();
  if (getValue(refreshName)) return true;
  if (getValue(COOKIES.access)) return true;
  if (getValue(COOKIES.legacyAccess)) return true;
  return false;
};

export const shouldAttemptSessionRefresh = (req: NextRequest) => {
  if (hasAuthSessionCookies((name) => req.cookies.get(name)?.value)) return true;

  const refreshName = getRefreshCookieName();
  const header = req.headers.get("cookie");
  if (!header?.trim()) return false;
  return (
    header.includes(`${refreshName}=`) ||
    header.includes(`${COOKIES.access}=`) ||
    header.includes(`${COOKIES.legacyAccess}=`)
  );
};

const getSetCookieLines = (response: Response): string[] => {
  const headers = response.headers as unknown as {
    getSetCookie?: () => string[];
  };
  if (typeof headers.getSetCookie === "function") return headers.getSetCookie();

  const single = response.headers.get("set-cookie");
  return single ? [single] : [];
};

const extractAccessTokenFromSetCookies = (
  setCookies: string[],
): string | null => {
  const names = [COOKIES.access, COOKIES.legacyAccess];

  for (const line of setCookies) {
    for (const name of names) {
      const prefix = `${name}=`;
      const index = line.indexOf(prefix);
      if (index === -1) continue;

      const start = index + prefix.length;
      const end = line.indexOf(";", start);
      const token = (
        end === -1 ? line.slice(start) : line.slice(start, end)
      ).trim();
      if (token) return token;
    }
  }

  return null;
};

const getRefreshTokenFromRequest = (req: NextRequest) => {
  const refreshName = getRefreshCookieName();
  const fromJar = req.cookies.get(refreshName)?.value;
  if (fromJar) return fromJar;

  const header = req.headers.get("cookie");
  if (!header) return null;

  const match = header.match(new RegExp(`(?:^|;\\s*)${refreshName}=([^;]*)`));
  const raw = match?.[1]?.trim();
  if (!raw) return null;

  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

export type RefreshSessionResult = {
  setCookies: string[];
  access: AccessPayload | null;
  accessToken: string | null;
  /** True when the refresh HTTP call succeeded (session must be kept). */
  ok: true;
};

export type RecoverSessionResult = {
  ok: boolean;
  setCookies: string[];
  access: AccessPayload | null;
};

export const tryRefreshSession = async (
  req: NextRequest,
  apiBaseOverride?: string,
): Promise<RefreshSessionResult | null> => {
  const API_BASE = apiBaseOverride ?? resolveMiddlewareApiBase(req);
  if (!API_BASE) return null;

  const refreshName = getRefreshCookieName();
  const refreshValue = getRefreshTokenFromRequest(req);
  if (!refreshValue) return null;

  const cookieHeader = buildForwardCookieHeader(req);

  try {
    const response = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: {
        cookie: cookieHeader,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) return null;

    const setCookies = getSetCookieLines(response);
    let accessToken = extractAccessTokenFromSetCookies(setCookies);

    if (!accessToken) {
      try {
        const body = (await response.json()) as {
          data?: { accessToken?: string } | null;
        } | null;
        accessToken =
          typeof body?.data?.accessToken === "string"
            ? body.data.accessToken
            : null;
      } catch {
        accessToken = null;
      }
    }

    // Successful refresh must keep the user signed in even if we cannot
    // extract/verify the JWT locally (e.g. missing JWT_SECRET in this process).
    if (!accessToken && setCookies.length === 0) return null;

    const access = accessToken ? await verifyAccessJwt(accessToken) : null;
    return {
      setCookies,
      access,
      accessToken: accessToken ?? "refreshed",
      ok: true,
    };
  } catch {
    return null;
  }
};

/**
 * Recover an expired/missing access token: profile first (like the browser client),
 * then `/auth/refresh` + profile retry. Only treat the session as dead when both fail.
 */
export const tryRecoverSession = async (
  req: NextRequest,
): Promise<RecoverSessionResult> => {
  const API_BASE = resolveMiddlewareApiBase(req);
  if (!API_BASE) return { ok: false, setCookies: [], access: null };

  if (!shouldAttemptSessionRefresh(req)) {
    return { ok: false, setCookies: [], access: null };
  }

  const allSetCookies: string[] = [];
  let cookies = buildForwardCookieHeader(req);

  const fetchProfile = (cookieHeader: string) =>
    fetch(`${API_BASE}/users/profile`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

  let profileRes = await fetchProfile(cookies);

  if (profileRes.status === 401) {
    const refreshed = await tryRefreshSession(req, API_BASE);
    if (!refreshed?.ok) {
      return { ok: false, setCookies: allSetCookies, access: null };
    }

    allSetCookies.push(...refreshed.setCookies);
    cookies = buildForwardCookieHeader(req, refreshed.setCookies);
    profileRes = await fetchProfile(cookies);
  }

  if (!profileRes.ok) {
    return { ok: false, setCookies: allSetCookies, access: null };
  }

  let access = await verifyAccessCookie(req);
  if (!access) {
    const token =
      extractAccessTokenFromSetCookies(allSetCookies) ??
      extractAccessFromCookieHeader(cookies);
    if (token) access = await verifyAccessJwt(token);
  }

  return { ok: true, setCookies: allSetCookies, access };
};
