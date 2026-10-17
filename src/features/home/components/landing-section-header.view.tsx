import type { ReactNode } from "react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

type LandingSectionHeaderProps = {
  title: ReactNode;
  /** Muted label on the opposite side of the title. */
  caption?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
};

export const LandingSectionHeader = ({
  title,
  caption,
  href,
  linkLabel = "مشاهده همه",
  className,
}: LandingSectionHeaderProps) => {
  return (
    <div className={cn("px-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden
            className="block h-3.5 w-[3px] shrink-0 rounded-full bg-primary"
          />
          <h2 className="truncate text-[13px] font-bold tracking-tight text-foreground">
            {title}
          </h2>
        </div>

        {href ? (
          <Link
            href={href}
            className="shrink-0 text-[11px] font-semibold text-primary/90 transition-colors hover:text-primary"
          >
            {linkLabel}
          </Link>
        ) : caption ? (
          <span className="shrink-0 text-[9px] font-normal text-muted-foreground">{caption}</span>
        ) : null}
      </div>
    </div>
  );
};
