"use client";

import { useUrlSheet } from "@/components/url-sheet";
import {
  ADMIN_DETAIL_PARAM,
  adminDetailParser,
  type AdminDetailValue,
} from "@/features/admin/components/admin-detail.params";

export const useAdminUrlSheet = () => {
  const { value: detail, isOpen, open, close, onOpenChange } = useUrlSheet(
    ADMIN_DETAIL_PARAM,
    adminDetailParser,
  );

  const mode = detail?.mode ?? "edit";
  const recordId = detail?.mode === "edit" ? detail.id : null;

  const openCreate = () => open({ mode: "create" } satisfies AdminDetailValue);
  const openEdit = (id: number) => open({ mode: "edit", id } satisfies AdminDetailValue);

  return {
    detail,
    isOpen,
    mode,
    recordId,
    openCreate,
    openEdit,
    close,
    onOpenChange,
  };
};
