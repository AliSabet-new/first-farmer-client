"use client";

import { createPortal } from "react-dom";

import { AdsFeedShimmer } from "@/features/ads/components/ads-shimmer";

type AdsListRestoreOverlayProps = {
  visible: boolean;
  showSpecialSales?: boolean;
};

export const AdsListRestoreOverlay = ({ visible, showSpecialSales = true }: AdsListRestoreOverlayProps) => {
  if (!visible || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] overflow-y-auto bg-slate-50/95">
      <AdsFeedShimmer showSearchBar={false} showSpecialSales={showSpecialSales} cardCount={8} />
    </div>,
    document.body,
  );
};

type AdsListRestoreShellProps = {
  isRestoring: boolean;
  children: React.ReactNode;
};

export const AdsListRestoreShell = ({ isRestoring, children }: AdsListRestoreShellProps) => {
  return <div className={isRestoring ? "invisible" : undefined}>{children}</div>;
};
