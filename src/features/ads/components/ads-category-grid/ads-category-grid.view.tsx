"use client";

import type { LucideIcon } from "lucide-react";

import type { ListingType } from "@/features/ads/api/ad-detail.types";
import { cn } from "@/lib/utils";
import {
  ADS_LISTING_TYPE_OPTIONS,
  ALL_CATEGORIES_ICON,
  MORE_CATEGORIES_ICON,
} from "@/features/ads/utils/ads-listing-type.utils";

type AdsCategoryGridProps = {
  selectedListingType: ListingType | null;
  onListingTypeSelect: (listingType: ListingType | null) => void;
  onShowMore?: () => void;
};

export const AdsCategoryGrid = ({
  selectedListingType,
  onListingTypeSelect,
  onShowMore,
}: AdsCategoryGridProps) => {
  return (
    <nav
      className="border-y border-gray-100 bg-white px-4 py-3"
      aria-label="نوع آگهی"
    >
      <div className="grid grid-cols-4 gap-y-3">
        <CategoryTile
          label="همه"
          icon={ALL_CATEGORIES_ICON.icon}
          iconClass={ALL_CATEGORIES_ICON.colorClass}
          activeBg={ALL_CATEGORIES_ICON.bgClass}
          activeRing={ALL_CATEGORIES_ICON.borderClass}
          isSelected={selectedListingType == null}
          onClick={() => onListingTypeSelect(null)}
        />

        {ADS_LISTING_TYPE_OPTIONS.map(({ value, style }) => (
          <CategoryTile
            key={value}
            label={style.label}
            icon={style.icon}
            iconClass={style.textClass}
            activeBg={style.bgClass}
            activeRing={style.borderClass}
            isSelected={selectedListingType === value}
            onClick={() => onListingTypeSelect(value)}
          />
        ))}

        <CategoryTile
          label="بیشتر"
          icon={MORE_CATEGORIES_ICON.icon}
          iconClass={MORE_CATEGORIES_ICON.colorClass}
          activeBg={MORE_CATEGORIES_ICON.bgClass}
          activeRing={MORE_CATEGORIES_ICON.borderClass}
          isSelected={false}
          onClick={() => onShowMore?.()}
        />
      </div>
    </nav>
  );
};

const CategoryTile = ({
  label,
  icon: Icon,
  iconClass,
  activeBg,
  activeRing,
  isSelected,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  iconClass: string;
  activeBg: string;
  activeRing: string;
  isSelected: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={isSelected}
    className="flex flex-col items-center gap-1.5 active:opacity-75"
  >
    <span
      className={cn(
        "flex size-12 items-center justify-center rounded-xl ring-1 transition-colors",
        isSelected ? cn(activeBg, activeRing) : "bg-gray-50 ring-gray-100",
      )}
    >
      <Icon size={21} strokeWidth={1.75} className={iconClass} />
    </span>
    <span
      className={cn(
        "line-clamp-1 w-full px-0.5 text-center text-[11px] leading-none",
        isSelected ? "font-semibold text-gray-900" : "font-medium text-gray-500",
      )}
    >
      {label}
    </span>
  </button>
);
