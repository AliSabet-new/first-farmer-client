"use client";

import { ChevronLeft } from "lucide-react";

import { Image } from "@/components/app-image";
import { Link } from "@/components/link";
import { shortcutDisabledClasses } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { cn } from "@/lib/utils";

import type { ServicesLinkItem } from "@/features/services/services.config";

const ServiceItemIcon = ({
  item,
  className,
}: {
  item: Pick<ServicesLinkItem, "icon" | "iconSrc">;
  className?: string;
}) => {
  if (item.iconSrc) {
    return (
      <Image
        src={item.iconSrc}
        alt=""
        width={18}
        height={18}
        className={cn("object-contain", className)}
      />
    );
  }

  const Icon = item.icon;
  if (!Icon) return null;

  return <Icon className={cn("size-[18px]", className)} />;
};

type ServicesRowCardProps = {
  item: ServicesLinkItem;
  onClick?: () => void;
  disable?: boolean;
};

export const ServicesRowCard = ({ item, onClick, disable = false }: ServicesRowCardProps) => {
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const isDisabled = resolveDisabled(disable || item.disable);
  const badge = item.badgeLabel?.trim();

  const content = (
    <>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          item.highlight ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
        )}
      >
        <ServiceItemIcon item={item} />
      </span>

      <div className="min-w-0 flex-1 text-right">
        <div className="flex items-center justify-start gap-1.5">
          <p
            className={cn(
              "min-w-0 flex-1 truncate text-right text-[13px] font-semibold",
              isDisabled ? "text-muted-foreground" : "text-foreground",
            )}
          >
            {item.title}
          </p>
          {badge ? (
            <span className="shrink-0 rounded-[5px] bg-[#ff5722] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
              {badge}
            </span>
          ) : null}
        </div>
        {item.subtitle ? (
          <p className="mt-0.5 truncate text-right text-[11px] text-muted-foreground">
            {item.subtitle}
          </p>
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

  const className = cn(
    "flex w-full items-center gap-3 rounded-xl border border-border/70 bg-card px-3 py-3 text-right transition active:scale-[0.99]",
    isDisabled && shortcutDisabledClasses,
  );

  if (isDisabled) {
    return (
      <div aria-disabled="true" dir="rtl" className={className}>
        {content}
      </div>
    );
  }

  if (onClick) {
    return (
      <button type="button" dir="rtl" onClick={onClick} className={className}>
        {content}
      </button>
    );
  }

  return (
    <Link href={item.href} dir="rtl" className={className}>
      {content}
    </Link>
  );
};
