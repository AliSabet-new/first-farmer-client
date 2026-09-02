"use client";

import { ChevronLeft } from "lucide-react";

import { Image } from "@/components/app-image";
import { Link } from "@/components/link";
import { shortcutDisabledClasses } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { cn } from "@/lib/utils";

type HubActionRowProps = {
  title: string;
  description?: string;
  iconSrc: string;
  disabled?: boolean;
  badge?: string;
  href?: string;
  onClick?: () => void;
  onNavigate?: () => void;
};

const rowClass = (disabled?: boolean) =>
  cn(
    "group flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 text-right shadow-sm transition-all",
    disabled
      ? cn(shortcutDisabledClasses, "cursor-not-allowed")
      : "hover:border-primary/30 hover:bg-primary/5 hover:shadow-md active:scale-[0.99]",
  );

export const HubActionRow = ({
  title,
  description,
  iconSrc,
  disabled,
  badge,
  href,
  onClick,
  onNavigate,
}: HubActionRowProps) => {
  const content = (
    <>
      <span
        className={cn(
          "relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/10 ring-1 ring-primary/10",
          disabled && "bg-muted ring-border/50",
        )}
      >
        <Image
          src={iconSrc}
          alt=""
          width={32}
          height={32}
          className="size-8 object-contain"
        />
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

  if (href && !disabled) {
    return (
      <Link href={href} onClick={onNavigate} className={rowClass(disabled)} dir="rtl">
        {content}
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
      {content}
    </button>
  );
};
