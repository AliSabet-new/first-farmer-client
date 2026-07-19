import { useSyncExternalStore } from "react";

/** `false` during SSR and the first client paint; `true` after hydration. */
export function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
