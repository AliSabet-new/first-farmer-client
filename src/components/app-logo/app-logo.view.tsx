import { Link } from "@/components/link";
import { AppLogoWordmark } from "@/components/icons/app-logo-wordmark";
import { cn } from "@/lib/utils";

import type { AppLogoProps } from "@/components/app-logo/types";

export const AppLogo = ({ className }: AppLogoProps) => {
  return (
    <Link
      href="/"
      aria-label="اول‌کشاورز"
      className={cn("inline-flex shrink-0 items-center", className)}
    >
      <AppLogoWordmark />
    </Link>
  );
};
