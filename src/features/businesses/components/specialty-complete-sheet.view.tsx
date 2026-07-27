"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { BusinessProfile } from "@/features/businesses/types";

type SpecialtyCompleteSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  business: BusinessProfile;
};

/** @deprecated Prefer `/profile/business/[id]/complete` Stage-2 page. */
export const SpecialtyCompleteSheet = ({
  open,
  onOpenChange,
  business,
}: SpecialtyCompleteSheetProps) => {
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    onOpenChange(false);
    router.push(`/profile/business/${business.id}/complete`);
  }, [open, business.id, onOpenChange, router]);

  return null;
};
