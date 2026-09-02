"use client";

import { createPortal } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";

import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

type PortalBottomSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  className?: string;
  /** Render above dialogs (admin modals, etc.) */
  elevated?: boolean;
};

export const PortalBottomSheet = ({
  open,
  onOpenChange,
  children,
  className,
  elevated = true,
}: PortalBottomSheetProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  if (!mounted || !open) return null;

  const overlayZ = elevated ? Z_INDEX.pickerOverlay : Z_INDEX.overlay;
  const contentZ = elevated ? Z_INDEX.pickerDrawer : Z_INDEX.drawer;

  return createPortal(
    <>
      <div
        className="fixed inset-0 bg-black/50"
        style={{ zIndex: overlayZ }}
        onClick={() => onOpenChange(false)}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed bottom-0 left-1/2 flex w-full max-w-md -translate-x-1/2 flex-col gap-4 rounded-t-2xl border-t bg-background p-4 shadow-lg",
          className,
        )}
        style={{ zIndex: contentZ }}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </>,
    document.body,
  );
};
