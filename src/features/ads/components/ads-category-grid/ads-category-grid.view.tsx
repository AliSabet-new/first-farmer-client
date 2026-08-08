"use client";

import { useEffect, useRef } from "react";
import type { LucideIcon } from "lucide-react";

import { Image } from "@/components/app-image";
import type { CategoryOption } from "@/features/ads/api/classified-feed.types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";
import {
  ALL_CATEGORIES_ICON,
  MORE_CATEGORIES_ICON,
} from "@/features/ads/utils/ads-listing-type.utils";

type AdsCategoryGridProps = {
  categories: CategoryOption[];
  selectedCategoryId: number | null;
  onCategorySelect: (categoryId: number | null) => void;
  onShowMore?: () => void;
};

const resolveCategoryIconUrl = (icon?: string | null) => {
  if (!icon?.trim()) return null;
  return resolveStorageUrl(icon);
};

export const AdsCategoryGrid = ({
  categories,
  selectedCategoryId,
  onCategorySelect,
  onShowMore,
}: AdsCategoryGridProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      if (element.scrollWidth <= element.clientWidth) return;
      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };

    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <nav
      ref={scrollRef}
      className="flex items-start gap-3 overflow-x-auto border-t border-gray-100 px-4 py-3 scrollbar-none"
      aria-label="دسته‌بندی آگهی"
    >
      <CategoryButton
        label="همه"
        icon={ALL_CATEGORIES_ICON.icon}
        iconClass={ALL_CATEGORIES_ICON.colorClass}
        activeBg={ALL_CATEGORIES_ICON.bgClass}
        activeRing={ALL_CATEGORIES_ICON.borderClass}
        isSelected={selectedCategoryId == null}
        onClick={() => onCategorySelect(null)}
      />

      {categories.map((category) => {
        const iconUrl = resolveCategoryIconUrl(category.icon);
        const isSelected = selectedCategoryId === category.id;

        return (
          <CategoryButton
            key={category.id}
            label={category.name}
            iconUrl={iconUrl}
            activeBg="bg-green-50"
            activeRing="ring-green-100"
            isSelected={isSelected}
            onClick={() => onCategorySelect(isSelected ? null : category.id)}
          />
        );
      })}

      {onShowMore ? (
        <CategoryButton
          label="بیشتر"
          icon={MORE_CATEGORIES_ICON.icon}
          iconClass={MORE_CATEGORIES_ICON.colorClass}
          activeBg={MORE_CATEGORIES_ICON.bgClass}
          activeRing={MORE_CATEGORIES_ICON.borderClass}
          isSelected={false}
          onClick={onShowMore}
        />
      ) : null}
    </nav>
  );
};

const CategoryButton = ({
  label,
  iconUrl,
  icon: Icon,
  iconClass,
  activeBg,
  activeRing,
  isSelected,
  onClick,
}: {
  label: string;
  iconUrl?: string | null;
  icon?: LucideIcon;
  iconClass?: string;
  activeBg: string;
  activeRing: string;
  isSelected: boolean;
  onClick: () => void;
}) => {
  const showIcon = Boolean(iconUrl || Icon);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={isSelected}
      title={label}
      className="flex w-16 shrink-0 flex-col items-center gap-1.5 active:opacity-75"
    >
      {showIcon ? (
        <span
          className={cn(
            "flex size-14 items-center justify-center overflow-hidden rounded-xl ring-1 transition-colors",
            isSelected ? cn(activeBg, activeRing) : "bg-white ring-gray-100",
          )}
        >
          {iconUrl ? (
            <Image
              src={iconUrl}
              alt=""
              width={28}
              height={28}
              className="object-contain"
            />
          ) : Icon ? (
            <Icon size={22} strokeWidth={1.75} className={iconClass} />
          ) : null}
        </span>
      ) : null}

      <span
        className={cn(
          "line-clamp-2 w-full text-center text-xs font-medium leading-tight",
          isSelected ? "text-green-700" : "text-gray-700",
        )}
      >
        {label}
      </span>
    </button>
  );
};
