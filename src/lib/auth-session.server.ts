import { cookies } from "next/headers";

import { hasAuthSessionCookies } from "@/proxy.utils";

/** Server-only: whether auth cookies suggest a logged-in session. */
export async function getServerHasSession(): Promise<boolean> {
  const store = await cookies();
  return hasAuthSessionCookies((name) => store.get(name)?.value);
}
