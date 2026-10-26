"use client";

import { createParser, useQueryState } from "nuqs";

export const APPLY_DRAWER_PARAM = "apply";

export type ApplyDrawerKind = "supplier" | "service";

/** `supplier` | `service` — also accepts legacy `1` as service. */
export const parseAsApplyDrawer = createParser<ApplyDrawerKind>({
  parse(value) {
    if (value === "supplier") return "supplier";
    if (value === "service" || value === "1") return "service";
    return null;
  },
  serialize(value) {
    return value;
  },
});

type UseApplyDrawerQueryOptions = {
  history?: "push" | "replace";
};

/**
 * Register-supplier / register-service-provider drawers synced to `?apply=`.
 * Browser back closes the drawer.
 */
export const useApplyDrawerQuery = (
  options?: UseApplyDrawerQueryOptions,
) => {
  const history = options?.history ?? "push";
  const [apply, setApply] = useQueryState(
    APPLY_DRAWER_PARAM,
    parseAsApplyDrawer.withOptions({ history, clearOnDefault: true }),
  );

  return {
    apply,
    isSupplierOpen: apply === "supplier",
    isServiceOpen: apply === "service",
    setApply,
    openSupplier: () => void setApply("supplier"),
    openService: () => void setApply("service"),
    close: () => void setApply(null),
    onSupplierOpenChange: (open: boolean) => {
      void setApply(open ? "supplier" : null);
    },
    onServiceOpenChange: (open: boolean) => {
      void setApply(open ? "service" : null);
    },
  };
};
