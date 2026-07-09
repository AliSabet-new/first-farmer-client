"use client";

import { UrlSheet } from "@/components/url-sheet";
import { SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ADMIN_DETAIL_PARAM,
  adminDetailParser,
} from "@/features/admin/components/admin-detail.params";
import { cn } from "@/lib/utils";

type AdminDetailSheetProps = {
  title: string;
  description?: string;
  isLoading?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

export const AdminDetailSheet = ({
  title,
  description,
  isLoading = false,
  children,
  footer,
  className,
}: AdminDetailSheetProps) => (
  <UrlSheet
    paramKey={ADMIN_DETAIL_PARAM}
    parser={adminDetailParser}
    side="left"
    className={cn("flex w-full flex-col gap-0 p-0 sm:max-w-2xl", className)}
  >
    <SheetHeader className="border-b px-6 py-5 text-right">
      <SheetTitle className="text-lg">{title}</SheetTitle>
      {description ? <SheetDescription>{description}</SheetDescription> : null}
    </SheetHeader>

    <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : (
        children
      )}
    </div>

    {footer ? <div className="mt-auto border-t bg-muted/20 px-6 py-4">{footer}</div> : null}
  </UrlSheet>
);
