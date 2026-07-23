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
};

export const ShortcutDisabledLink = ({
  href,
  isDisabled,
  className,
  children,
}: ShortcutDisabledLinkProps) => {
  if (isDisabled) {
    return (
      <div aria-disabled="true" className={cn(className, shortcutDisabledClasses)}>
        {children}
      </div>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
};
