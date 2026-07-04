"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { canNavigateBackInApp, resolveBackTarget } from "@/components/link/link.utils";
import { cn } from "@/lib/utils";

import type { LinkProps } from "@/components/link/types";

export const MyLink = ({
  backButton = false,
  className,
  href,
  children,
  storageKey = "back_url",
  onClick,
  ...rest
}: LinkProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const getStoredPath = () => {
    if (typeof window === "undefined") {
      return null;
    }
    return localStorage.getItem(storageKey);
  };

  const setStoredPath = (value: string) => {
    if (typeof window === "undefined") {
      return;
    }
    localStorage.setItem(storageKey, value);
  };

  const handleRegularClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    setStoredPath(pathname);
    onClick?.(event);
  };

  if (backButton) {
    const fallbackHref = resolveBackTarget(pathname, getStoredPath(), href);

    const handleBackClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      onClick?.(event);

      if (canNavigateBackInApp()) {
        router.back();
        return;
      }

      router.push(fallbackHref);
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
      onClick={handleRegularClick}
      {...rest}
    >
      {children}
    </NextLink>
  );
};

