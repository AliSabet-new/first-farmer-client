"use client";

import { createPortal } from "react-dom";

import { ProductsFeedShimmer } from "@/features/products/components/products-shimmer";

type ProductsListRestoreOverlayProps = {
  visible: boolean;
  showSpecialSales?: boolean;
};

export const ProductsListRestoreOverlay = ({
  visible,
  showSpecialSales = true,
}: ProductsListRestoreOverlayProps) => {
  if (!visible || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] overflow-y-auto bg-slate-50/95">
      <ProductsFeedShimmer showSearchBar={false} showSpecialSales={showSpecialSales} cardCount={8} />
    </div>,
    document.body,
  );
};

type ProductsListRestoreShellProps = {
  isRestoring: boolean;
  children: React.ReactNode;
};

export const ProductsListRestoreShell = ({ isRestoring, children }: ProductsListRestoreShellProps) => {
  return <div className={isRestoring ? "invisible" : undefined}>{children}</div>;
};
