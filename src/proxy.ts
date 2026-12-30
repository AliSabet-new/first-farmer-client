import { NextRequest, NextResponse } from "next/server";

import {
  ROUTES,
  getBacklinkFromRequest,
  hasRefreshSessionCookie,
  matchesRoute,
  redirectTo,
  redirectToLogin,
  shouldAttemptSessionRefresh,
  tryRefreshSession,
  verifyAccessCookie,
  withForwardedSetCookies,
} from "@/proxy.utils";


/**
 * Auth gate aligned with Meydan:
 * - If access JWT is missing/stale and refresh cookie exists → POST /auth/refresh
 * - Forward Set-Cookie (new access OR clears on dead refresh)
 * - hasSession stays true when refresh succeeded even if local JWT verify is unavailable
 * - Transient refresh failure (slow network / timeout / 5xx) keeps a soft session when
 *   a refresh cookie is still present — never bounce logged-in users to OTP
 * - Only definitive refresh rejection (401/403 / cookie clears) forces login
 */
export default async function proxy(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  let access = await verifyAccessCookie(req);
  const refreshedCookies: string[] = [];
  let refreshedAccessToken: string | null = null;
  /** API rejected refresh — session is dead (cookies cleared or 401/403). */
  let refreshRejected = false;
  /** Refresh could not complete (timeout/network/5xx) but cookies may still be valid. */
  let refreshTransient = false;

  if (!access && shouldAttemptSessionRefresh(req)) {
    const refreshed = await tryRefreshSession(req);
    if (refreshed) {
      refreshedCookies.push(...refreshed.setCookies);
      if (refreshed.ok) {
        access = refreshed.access;
        refreshedAccessToken = refreshed.accessToken;
      } else {
        refreshRejected = true;
      }
    } else if (hasRefreshSessionCookie(req)) {
      // Had a refresh cookie but refresh returned null → treat as soft session.
      refreshTransient = true;
    }
  }

  const hasSoftSession = !refreshRejected && refreshTransient;
  const hasSession =
    Boolean(access) || Boolean(refreshedAccessToken) || hasSoftSession;

  const isPublicAuth = matchesRoute(pathname, ROUTES.publicAuth);
  const isProtected = matchesRoute(pathname, ROUTES.protected);

  if (isPublicAuth) {
    if (hasSession) {
      const backlink = getBacklinkFromRequest(req);
      return withForwardedSetCookies(redirectTo(backlink ?? "/", req), refreshedCookies);
    }

    return withForwardedSetCookies(NextResponse.next(), refreshedCookies);
  }

  if (isProtected && !hasSession) {
    return withForwardedSetCookies(redirectToLogin(req), refreshedCookies);
  }

  return withForwardedSetCookies(NextResponse.next(), refreshedCookies);
}

export const config = {
  matcher: [
    "/auth/signin",
    "/auth/verify",
    "/profile",
    "/profile/:path*",
    "/products/new",
    "/products/new/:path*",
    "/supplier-products/:path*",
    "/ads/new",
    "/ads/new/:path*",
    "/user/fun",
    "/video/new",
    "/videos/new",
    "/chats/:path*",
    "/chat/:path*",
    "/suppliers/apply",
    "/suppliers/apply/:path*",
    "/suppliers/apply-intro",
    "/product-suppliers/apply",
    "/product-suppliers/apply/:path*",
    "/product-suppliers/request",
    "/product-suppliers/:slug/request",
    "/inputs-suppliers/apply",
    "/inputs-suppliers/apply/:path*",
    "/inputs-suppliers/request",
    "/inputs-suppliers/:slug/request",
    "/equipment-suppliers/apply",
    "/equipment-suppliers/apply/:path*",
    "/equipment-suppliers/request",
    "/equipment-suppliers/:slug/request",
  ],
};
