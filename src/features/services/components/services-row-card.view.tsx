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
          "flex size-12 shrink-0 items-center justify-center rounded-full",
          item.highlight ? "bg-newreezGreen text-white" : "bg-amber-50 text-primary",
        )}
      >
        <Icon className="size-5" />
      </span>

      <div className="min-w-0 flex-1 text-right">
        <p className="truncate text-sm font-bold text-foreground">{item.title}</p>
        {item.subtitle ? (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.subtitle}</p>
        ) : null}
      </div>

      {item.ctaLabel ? (
        <span className="shrink-0 rounded-lg bg-newreezGreen px-3 py-1.5 text-xs font-bold text-white">
          {item.ctaLabel}
        </span>
      ) : (
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/70" />
      )}
    </>
  );

  const className =
    "flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm transition active:scale-[0.98]";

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
