import { NextRequest, NextResponse } from "next/server";

import {
  ROUTES,
  getBacklinkFromRequest,
  matchesRoute,
  redirectTo,
  redirectToLogin,
  shouldAttemptSessionRefresh,
  tryRefreshSession,
  verifyAccessCookie,
  withForwardedSetCookies,
} from "@/proxy.utils";

export default async function proxy(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  let access = await verifyAccessCookie(req);
  const refreshedCookies: string[] = [];
  let refreshedAccessToken: string | null = null;

  if (!access && shouldAttemptSessionRefresh(req)) {
    const refreshed = await tryRefreshSession(req);
    if (refreshed) {
      refreshedCookies.push(...refreshed.setCookies);
      access = refreshed.access;
      refreshedAccessToken = refreshed.accessToken;
    }
  }

  const hasSession = Boolean(access) || Boolean(refreshedAccessToken);
  const isPublicAuth = matchesRoute(pathname, ROUTES.publicAuth);
  const isProtected = matchesRoute(pathname, ROUTES.protected);

  if (isPublicAuth) {
    if (hasSession) {
      const backlink = getBacklinkFromRequest(req);
      if (backlink && pathname === "/auth/signin") {
        return withForwardedSetCookies(redirectTo(backlink, req), refreshedCookies);
      }

      return withForwardedSetCookies(redirectTo("/", req), refreshedCookies);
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
    "/land/new",
    "/land/new/:path*",
    "/ads/new/:path*",
    "/chats/:path*",
    "/chat/:path*",
  ],
};
