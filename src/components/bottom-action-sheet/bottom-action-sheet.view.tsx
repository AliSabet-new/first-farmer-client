"use client";

import type { ReactNode } from "react";
import { ChevronLeft, X } from "lucide-react";

import { Link } from "@/components/link";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const SHELL_CLASS =
  "z-[310] mx-auto w-full max-w-md gap-0 overflow-hidden rounded-t-[28px] border-0 px-0 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 bg-gradient-to-b from-background to-muted/25 shadow-[0_-8px_40px_rgba(0,0,0,0.12)] [&>button]:hidden";

type BottomActionSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Optional close control in the header (filter sheet, etc.) */
  showCloseButton?: boolean;
  className?: string;
};

export const BottomActionSheet = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  showCloseButton = false,
  className,
}: BottomActionSheetProps) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent
      side="bottom"
      hideCloseButton
      dir="rtl"
      overlayClassName="z-[300]"
      className={cn(SHELL_CLASS, className)}
    >
      <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />

      <div className="relative px-5 pt-3">
        {showCloseButton ? (
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute left-0 top-0 z-10 flex size-9 items-center justify-center rounded-full bg-muted/80 text-muted-foreground transition hover:bg-muted"
            aria-label="بستن"
          >
            <X className="size-4" />
          </button>
        ) : null}

        <SheetHeader className="space-y-1 p-0 text-right">
          <SheetTitle className="text-[16px] font-bold leading-7">{title}</SheetTitle>
          {description ? (
            <SheetDescription className="text-[12px] leading-5 text-muted-foreground">
              {description}
            </SheetDescription>
          ) : null}
        </SheetHeader>
      </div>

      <div className="flex flex-col gap-3 overflow-y-auto px-5 pb-2 pt-4 scrollbar-none">
        {children}
      </div>
    </SheetContent>
  </Sheet>
);

type BottomActionSheetRowProps = {
  title: string;
  description?: string;
  icon: ReactNode;
  disabled?: boolean;
  badge?: string;
  onClick?: () => void;
  href?: string;
  onNavigate?: () => void;
};

const rowClass = (disabled?: boolean) =>
  cn(
    "group flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-right shadow-sm transition-all",
    disabled
      ? "cursor-not-allowed opacity-60"
      : "hover:border-primary/30 hover:bg-primary/5 hover:shadow-md active:scale-[0.99]",
  );

const RowContent = ({
  title,
  description,
  icon,
  badge,
  disabled,
}: Pick<BottomActionSheetRowProps, "title" | "description" | "icon" | "badge" | "disabled">) => (
  <>
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10",
        disabled && "bg-muted text-muted-foreground ring-border/50",
      )}
    >
      {icon}
    </span>

    <span className="min-w-0 flex-1 text-right">
      <span className="flex items-center justify-start gap-2">
        {badge ? (
          <span className="shrink-0 rounded-md bg-[#ff5722] px-1.5 py-0.5 text-[9px] font-bold text-white">
            {badge}
          </span>
        ) : null}
        <span
          className={cn(
            "block text-[14px] font-bold leading-6",
            disabled ? "text-muted-foreground" : "text-foreground group-hover:text-primary",
          )}
        >
          {title}
        </span>
      </span>
      {description ? (
        <span className="mt-0.5 block text-[12px] leading-5 text-muted-foreground">
          {description}
        </span>
      ) : null}
    </span>

    <ChevronLeft
      className={cn(
        "size-5 shrink-0 text-muted-foreground transition",
        !disabled && "group-hover:text-primary",
      )}
      aria-hidden
    />
  </>
);

export const BottomActionSheetRow = ({
  title,
  description,
  icon,
  disabled,
  badge,
  onClick,
  href,
  onNavigate,
}: BottomActionSheetRowProps) => {
  if (href && !disabled) {
    return (
      <Link
        href={href}
        onClick={onNavigate}
        className={rowClass(disabled)}
        dir="rtl"
      >
        <RowContent
          title={title}
          description={description}
          icon={icon}
          badge={badge}
          disabled={disabled}
        />
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={rowClass(disabled)}
      dir="rtl"
    >
      <RowContent
        title={title}
        description={description}
        icon={icon}
        badge={badge}
        disabled={disabled}
      />
    </button>
  );
};
