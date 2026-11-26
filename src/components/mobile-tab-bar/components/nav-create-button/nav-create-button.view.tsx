"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLinkStatus } from "next/link";

import { Plus } from "lucide-react";

import { useRoutePrefetch } from "@/hooks/use-route-prefetch";
import { cn } from "@/lib/utils";

type NavCreateButtonProps = {
  label: string;
  ariaLabel?: string;
  icon?: ReactNode;
  /** Logo fills the raised circle. Accent keeps the green plus button. */
  appearance?: "accent" | "logo";
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  dark?: boolean;
};

const CreatePendingRing = () => {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-hidden
      className="absolute inset-0 animate-pulse rounded-full ring-2 ring-primary/50"
    />
  );
};

export const NavCreateButton = ({
  label,
  ariaLabel,
  icon,
  appearance = "accent",
  href,
  onClick,
  disabled = false,
  dark = false,
}: NavCreateButtonProps) => {
  const prefetch = useRoutePrefetch(true);

  const className = cn(
    "flex min-w-0 flex-1 touch-manipulation select-none flex-col items-center justify-center gap-1",
    "transition-transform duration-100 active:scale-95",
    disabled &&
      "pointer-events-none cursor-not-allowed opacity-50 active:scale-100",
  );

  const content = (
    <>
      {/* Icon slot matches the height of sibling tab icons so the label stays aligned.
          The circle is anchored to the slot bottom and grows upward, overflowing the
          top of the bar without covering the label. */}
      <span className="relative flex h-[21px] w-10 items-center justify-center">
        <span
          className={cn(
            "absolute bottom-0 left-1/2 flex size-10 -translate-x-1/2 items-center justify-center rounded-full ring-4",
            dark ? "ring-[#0d130f]" : "ring-white",
            appearance === "logo"
              ? "overflow-hidden bg-white shadow-md shadow-black/10"
              : "bg-primary text-white shadow-md shadow-primary/30",
          )}
        >
          {icon ?? <Plus size={20} strokeWidth={2.5} />}
          {href ? <CreatePendingRing /> : null}
        </span>
      </span>

      <span className="mt-0.5 max-w-19 truncate text-center text-[10px] font-bold leading-none text-primary">
        {label}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        prefetch={prefetch}
        aria-label={ariaLabel ?? label}
        aria-disabled={disabled}
        style={{ WebkitTapHighlightColor: "transparent" }}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={cn(className, disabled && "cursor-not-allowed")}
    >
      {content}
    </button>
  );
};
