"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

export const shortcutDisabledClasses =
  "cursor-not-allowed grayscale opacity-55 saturate-50";

type ShortcutDisabledLinkProps = {
  href: string;
  isDisabled: boolean;
  className: string;
  children: ReactNode;
  onClick?: () => void;
};

const showComingSoonToast = () => {
  toast.message("این خدمت هنوز فعال نشده است", {
    description: "به‌زودی در اول کشاورز در دسترس قرار می‌گیرد.",
  });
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
      <button
        type="button"
        aria-disabled="true"
        onClick={showComingSoonToast}
        className={cn(className, shortcutDisabledClasses)}
      >
        {children}
      </button>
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
