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
};

const tileClass = (disabled?: boolean) =>
  cn(
    "group flex min-h-[7.75rem] w-full min-w-0 flex-col items-center justify-center gap-2 rounded-2xl px-2.5 py-3.5 text-center",
    "bg-[#f4f6f4] ring-1 ring-[#dfe5df] shadow-[0_4px_14px_-6px_rgba(15,23,42,0.16)] transition duration-200",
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
}: HubActionTileProps) => {
  const content = (
    <>
      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-[#e2e8e3] shadow-sm">
        <Image src={iconSrc} alt="" fill sizes="48px" className="object-contain p-0.5" />
      </div>
      <div className="flex w-full min-w-0 flex-col gap-0.5 overflow-hidden">
        <span
          className={cn(
            "w-full min-w-0 truncate text-[12px] font-bold leading-5 transition-colors",
            disabled ? "text-muted-foreground" : "text-[#1a1c1a] group-hover:text-primary",
          )}
        >
          {title}
        </span>
        {description ? (
          <span
            className={cn(
              "w-full min-w-0 truncate text-[10px] font-medium leading-4",
              disabled ? "text-muted-foreground/80" : "text-[#5f6b63] group-hover:text-[#3f4a43]",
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
      <Link href={href} onClick={onNavigate} className={tileClass(disabled)}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={tileClass(disabled)}
    >
      {content}
    </button>
  );
};
