"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";

import { navigateInAppBack } from "@/lib/navigation-history";
import { cn } from "@/lib/utils";

import type { LinkProps } from "@/components/link/types";

export const MyLink = ({
  backButton = false,
  className,
  href,
  children,
  storageKey: _storageKey,
  onClick,
  ...rest
}: LinkProps) => {
  const router = useRouter();

  if (backButton) {
    const fallbackHref = href || "/";

    const handleBackClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      onClick?.(event);
      navigateInAppBack(router, fallbackHref);
    };

    return (
      <NextLink
        href={fallbackHref}
        className={cn(className)}
        onClick={handleBackClick}
        {...rest}
      >
        {children}
      </NextLink>
    );
  }

  return (
    <NextLink
      href={href}
      className={cn(className)}
      onClick={onClick}
      {...rest}
    >
      {children}
    </NextLink>
  );
};
