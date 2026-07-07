import { cookies } from "next/headers";

import { COOKIES, getRefreshCookieName, verifyAccessJwt } from "@/proxy.utils";

export const getServerHasSession = async (): Promise<boolean> => {
  const store = await cookies();
  const refreshCookie = getRefreshCookieName();

  return Boolean(
    store.get(refreshCookie)?.value ||
      store.get(COOKIES.access)?.value ||
      store.get(COOKIES.legacyAccess)?.value,
  );
};

export const getServerVerifiedAccessSession = async () => {
  const store = await cookies();
  const token =
    store.get(COOKIES.access)?.value ?? store.get(COOKIES.legacyAccess)?.value;

  if (!token) {
    return null;
  }

  return verifyAccessJwt(token);
};

