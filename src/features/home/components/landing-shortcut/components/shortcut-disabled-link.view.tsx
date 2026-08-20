"use client";

import type { ReactNode } from "react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

export const shortcutDisabledClasses =
  "pointer-events-none cursor-not-allowed grayscale opacity-55 saturate-50";

type ShortcutDisabledLinkProps = {
  href: string;
  isDisabled: boolean;
  className: string;
  children: ReactNode;
  onClick?: () => void;
};

export const ShortcutDisabledLink = ({
  href,
  isDisabled,
  className,
  children,
  onClick,
}: ShortcutDisabledLinkProps) => {
  if (isDisabled) {
    return (
      <div aria-disabled="true" className={cn(className, shortcutDisabledClasses)}>
        {children}
      </div>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {children}
      </button>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
};
