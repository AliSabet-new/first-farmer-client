import { cookies } from "next/headers";

import { COOKIES, getRefreshCookieName } from "@/proxy.utils";

export const getServerHasSession = async (): Promise<boolean> => {
  const store = await cookies();
  const refreshCookie = getRefreshCookieName();

  return Boolean(
    store.get(refreshCookie)?.value ||
      store.get(COOKIES.access)?.value ||
      store.get(COOKIES.legacyAccess)?.value,
  );
};

