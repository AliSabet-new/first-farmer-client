"use client";

import { ChevronLeft } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

import type { ServicesLinkItem } from "@/features/services/services.config";

type ServicesRowCardProps = {
  item: ServicesLinkItem;
  onClick?: () => void;
};

export const ServicesRowCard = ({ item, onClick }: ServicesRowCardProps) => {
  const Icon = item.icon;

  const content = (
    <>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          item.highlight ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
        )}
      >
        <Icon className="size-[18px]" />
      </span>

      <div className="min-w-0 flex-1 text-right">
        <p className="truncate text-[13px] font-semibold text-foreground">{item.title}</p>
        {item.subtitle ? (
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.subtitle}</p>
        ) : null}
      </div>

      {item.ctaLabel ? (
        <span className="shrink-0 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground">
          {item.ctaLabel}
        </span>
      ) : (
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/70" />
      )}
    </>
  );

  const className =
    "flex w-full items-center gap-3 rounded-xl border border-border/70 bg-card px-3 py-3 transition active:scale-[0.99]";

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {content}
      </button>
    );
  }

  return (
    <Link href={item.href} className={className}>
      {content}
    </Link>
  );
};
