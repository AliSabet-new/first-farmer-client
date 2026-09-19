"use client";

import { useCallback, useEffect, useState } from "react";

import { useUrlSheet } from "@/components/url-sheet";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useCreateReport } from "@/features/reports/api/use-create-report.api";
import type { ReportEntityType } from "@/features/reports/api/report.types";

type Options = {
  entityType: ReportEntityType;
  entityId: number;
  /** For BUSINESS reports: which supplier stack page the user reported from. */
  entityKind?: "PRODUCT" | "INPUTS" | "EQUIPMENT";
  detailPath: string;
};

/** @deprecated Prefer useReportDrawer — same implementation. */
export const useListingReportDrawer = (options: Options) => useReportDrawer(options);

export const useReportDrawer = ({ entityType, entityId, entityKind, detailPath }: Options) => {
  const { isOpen, open, close, onOpenChange } = useUrlSheet("report");
  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const createReport = useCreateReport();

  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  const signInBacklink = `${detailPath}?report=true`;

  const redirectToSignIn = useCallback(() => {
    window.location.href = `/auth/signin?backlink=${encodeURIComponent(signInBacklink)}`;
  }, [signInBacklink]);

  useEffect(() => {
    if (!isOpen || isProfileLoading) return;
    if (!profile?.id) redirectToSignIn();
  }, [isOpen, isProfileLoading, profile?.id, redirectToSignIn]);

  const handleOpen = useCallback(() => {
    if (!profile?.id) {
      redirectToSignIn();
      return;
    }
    open();
  }, [open, profile?.id, redirectToSignIn]);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setError("");
        close();
        return;
      }
      handleOpen();
    },
    [close, handleOpen],
  );

  const submit = useCallback(async () => {
    if (!profile?.id) {
      redirectToSignIn();
      return;
    }

    const trimmed = body.trim();
    if (trimmed.length < 10) {
      setError("توضیحات باید حداقل ۱۰ کاراکتر باشد");
      return;
    }

    setError("");

    try {
      await createReport.mutateAsync({
        entityType,
        entityId,
        ...(entityType === "BUSINESS" && entityKind ? { entityKind } : {}),
        description: trimmed,
      });
      setBody("");
      close();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "خطا در ارسال گزارش");
    }
  }, [
    body,
    close,
    createReport,
    entityId,
    entityKind,
    entityType,
    profile?.id,
    redirectToSignIn,
  ]);

  return {
    isOpen: isOpen && Boolean(profile?.id),
    onOpenChange: handleOpenChange,
    open: handleOpen,
    body,
    setBody,
    error,
    submit,
    isPending: createReport.isPending,
  };
};
