import type { ReactNode } from "react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

type LandingSectionHeaderProps = {
  title: ReactNode;
  href?: string;
  linkLabel?: string;
  subtitle?: string;
  className?: string;
};

export const LandingSectionHeader = ({
  title,
  href,
  linkLabel = "مشاهده همه",
  subtitle,
  className,
}: LandingSectionHeaderProps) => {
  return (
    <div className={cn("px-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden className="block h-5 w-1 shrink-0 rounded-full bg-primary" />
          <h2 className="truncate text-sm font-bold text-foreground">{title}</h2>
        </div>

        {href ? (
          <Link
            href={href}
            className="shrink-0 text-xs font-semibold text-primary transition-opacity hover:opacity-80"
          >
            {linkLabel}
          </Link>
        ) : null}
      </div>

      {subtitle ? (
        <p className="mt-1 pe-3 text-[11px] text-muted-foreground">{subtitle}</p>
      ) : null}
    </div>
  );
};
