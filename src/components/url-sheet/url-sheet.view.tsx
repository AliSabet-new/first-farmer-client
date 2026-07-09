"use client";

import { Suspense } from "react";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useUrlSheet } from "@/components/url-sheet/use-url-sheet";
import { urlSheetBooleanParser } from "@/components/url-sheet/url-sheet.params";

type UrlSheetProps = Omit<React.ComponentProps<typeof SheetContent>, "onOpenChange"> & {
  paramKey: string;
  trigger?: React.ReactNode;
  fallback?: React.ReactNode;
  parser?: unknown;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
};

const UrlSheetInner = ({
  paramKey,
  trigger,
  parser = urlSheetBooleanParser,
  onOpenChange,
  children,
  ...sheetProps
}: UrlSheetProps) => {
  const { isOpen, onOpenChange: syncOpenChange } = useUrlSheet(paramKey, parser as never);

  const handleOpenChange = (next: boolean) => {
    syncOpenChange(next);
    onOpenChange?.(next);
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
      <SheetContent {...sheetProps}>{children}</SheetContent>
    </Sheet>
  );
};

export const UrlSheet = ({ fallback = null, ...props }: UrlSheetProps) => (
  <Suspense fallback={fallback}>
    <UrlSheetInner {...props} />
  </Suspense>
);
