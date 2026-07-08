import type { ReactNode } from "react";

import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

type NavCreateButtonProps = {
  label: string;
  ariaLabel?: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
};

export const NavCreateButton = ({
  label,
  ariaLabel,
  icon,
  onClick,
  disabled = false,
}: NavCreateButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={cn(
        "flex min-w-0 flex-1 touch-manipulation select-none flex-col items-center justify-center gap-1",
        "transition-transform duration-100 active:scale-95",
        disabled && "cursor-not-allowed opacity-50 active:scale-100",
      )}
    >
      {/* Icon slot matches the height of sibling tab icons so the label stays aligned.
          The circle is anchored to the slot bottom and grows upward, overflowing the
          top of the bar without covering the label. */}
      <span className="relative flex h-[21px] w-10 items-center justify-center">
        <span className="absolute bottom-0 left-1/2 flex size-10 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-white shadow-md shadow-primary/30 ring-4 ring-white">
          {icon ?? <Plus size={20} strokeWidth={2.5} />}
        </span>
      </span>

      <span className="mt-0.5 max-w-19 truncate text-center text-[10px] font-bold leading-none text-primary">
        {label}
      </span>
    </button>
  );
};
