"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";

type SheetKind = "apply" | "apply-service";

const sheetFromApply = (apply: string | null): SheetKind | null => {
  if (apply === "supplier") return "apply";
  if (apply === "service" || apply === "1") return "apply-service";
  return null;
};

/** Keeps `/services?apply=supplier|service` opening the existing signup flow. */
export const ServicesApplyQuery = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const apply = searchParams.get("apply");
  const [dismissed, setDismissed] = useState(false);
  const kind = dismissed ? null : sheetFromApply(apply);

  const close = () => {
    setDismissed(true);
    if (apply) router.replace("/services", { scroll: false });
  };

  return (
    <>
      <ApplyCategorySheet
        open={kind === "apply"}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        step="apply-kind"
      />
      <ApplyCategorySheet
        open={kind === "apply-service"}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        step="apply-service-category"
      />
    </>
  );
};
