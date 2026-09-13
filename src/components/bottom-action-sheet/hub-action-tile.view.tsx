"use client";

import { Image } from "@/components/app-image";
import { Link } from "@/components/link";
import { shortcutDisabledClasses } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { cn } from "@/lib/utils";

type HubActionTileProps = {
  title: string;
  description?: string;
  iconSrc: string;
  disabled?: boolean;
  href?: string;
  onClick?: () => void;
  onNavigate?: () => void;
  /** Compact: smaller icon, fits a single horizontal row. */
  variant?: "default" | "compact";
};

const tileClass = (disabled?: boolean, variant: "default" | "compact" = "default") =>
  cn(
    "group flex w-full min-w-0 flex-col items-center text-center transition duration-200",
    variant === "compact"
      ? "flex-1 gap-1 rounded-xl px-1 py-2.5"
      : "min-h-[7.75rem] justify-center gap-2 rounded-2xl px-2.5 py-3.5",
    "bg-[#f4f6f4] ring-1 ring-[#dfe5df] shadow-[0_4px_14px_-6px_rgba(15,23,42,0.16)]",
    disabled
      ? shortcutDisabledClasses
      : "hover:bg-white hover:ring-primary/40 hover:shadow-[0_8px_22px_-8px_rgba(0,106,55,0.22)] active:scale-[0.98]",
  );

export const HubActionTile = ({
  title,
  description,
  iconSrc,
  disabled,
  href,
  onClick,
  onNavigate,
  variant = "default",
}: HubActionTileProps) => {
  const compact = variant === "compact";
  const iconBox = compact ? "size-12 rounded-lg p-0.5" : "size-12 rounded-xl p-1.5";
  const iconSizes = compact ? "36px" : "48px";

  const content = (
    <>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-white ring-1 ring-[#e2e8e3] shadow-sm",
          iconBox,
        )}
      >
        <Image
          src={iconSrc}
          alt=""
          fill
          sizes={iconSizes}
          className="object-contain "
        />
      </div>
      <div className="flex w-full min-w-0 flex-col gap-0.5 overflow-hidden">
        <span
          className={cn(
            "w-full min-w-0 truncate font-bold transition-colors",
            compact ? "text-[11px] leading-4" : "text-[12px] leading-5",
            disabled
              ? "text-muted-foreground"
              : "text-[#1a1c1a] group-hover:text-primary",
          )}
        >
          {title}
        </span>
        {description ? (
          <span
            className={cn(
              "w-full min-w-0 font-medium",
              compact
                ? "line-clamp-2 text-[9px] leading-3.5"
                : "truncate text-[10px] leading-4",
              disabled
                ? "text-muted-foreground/80"
                : "text-[#5f6b63] group-hover:text-[#3f4a43]",
            )}
          >
            {description}
          </span>
        ) : null}
      </div>
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} onClick={onNavigate} className={tileClass(disabled, variant)}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={tileClass(disabled, variant)}
    >
      {content}
    </button>
  );
};
