"use client";

import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

/** Padding-top for a single-row fixed mobile header (title row only). */
export const MOBILE_FIXED_HEADER_PT =
  "pt-[calc(3.5rem+max(0.625rem,env(safe-area-inset-top)))]";

/** Padding-top when a second row (tabs) sits under the title row. */
export const MOBILE_FIXED_HEADER_WITH_SUBROW_PT =
  "pt-[calc(6rem+max(0.625rem,env(safe-area-inset-top)))]";

type MobileFixedPageHeaderProps = {
  title?: string;
  subtitle?: string;
  onBack: () => void;
  backLabel?: string;
  right?: ReactNode;
  footer?: ReactNode;
  className?: string;
  borderClassName?: string;
  /** Center title between back and right slots (profile-style). */
  centerTitle?: boolean;
};

export const MobileFixedPageHeader = ({
  title,
  subtitle,
  onBack,
  backLabel = "بازگشت",
  right,
  footer,
  className,
  borderClassName = "border-border/70",
  centerTitle = false,
}: MobileFixedPageHeaderProps) => (
  <header
    className={cn(
      "fixed inset-x-0 top-0 mx-auto w-full max-w-md border-b bg-background/95 backdrop-blur-md",
      borderClassName,
      className,
    )}
    style={{ zIndex: Z_INDEX.appHeader }}
  >
    <div
      className={cn(
        "gap-2 px-3 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]",
        centerTitle ? "grid grid-cols-[2.25rem_1fr_2.25rem] items-center" : "flex items-center",
      )}
    >
      <button
        type="button"
        onClick={onBack}
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
        aria-label={backLabel}
      >
        <ChevronRight className="size-5" />
      </button>
      {centerTitle ? (
        <>
          <div className="min-w-0 text-center">
            {title ? (
              <h1 className="truncate text-[15px] font-bold leading-6">{title}</h1>
            ) : null}
            {subtitle ? (
              <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <div className="flex size-9 shrink-0 items-center justify-center justify-self-end relative z-10">
            {right ?? <span className="size-9" aria-hidden />}
          </div>
        </>
      ) : (
        <>
          <div className="min-w-0 flex-1">
            {title ? (
              <h1 className="truncate text-[15px] font-bold leading-6">{title}</h1>
            ) : null}
            {subtitle ? (
              <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          {right ? <div className="shrink-0">{right}</div> : null}
        </>
      )}
    </div>
    {footer}
  </header>
);
