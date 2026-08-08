"use client";

import type { LucideIcon } from "lucide-react";

import type { ListingType } from "@/features/ads/api/ad-detail.types";
import { cn } from "@/lib/utils";
import {
  ADS_LISTING_TYPE_OPTIONS,
  ALL_CATEGORIES_ICON,
  MORE_CATEGORIES_ICON,
} from "@/features/ads/utils/ads-listing-type.utils";

type AdsListingTypeGridProps = {
  selectedListingType: ListingType | null;
  onListingTypeSelect: (listingType: ListingType | null) => void;
  onShowMore?: () => void;
  disabled?: boolean;
};

export const AdsListingTypeGrid = ({
  selectedListingType,
  onListingTypeSelect,
  onShowMore,
  disabled = false,
}: AdsListingTypeGridProps) => {
  return (
    <nav
      className="grid grid-cols-3 gap-x-1 gap-y-3 border-t border-gray-100 bg-white px-3 py-3"
      aria-label="نوع آگهی"
      aria-busy={disabled}
    >
      <ListingTypeButton
        label="همه"
        icon={ALL_CATEGORIES_ICON.icon}
        iconClass={ALL_CATEGORIES_ICON.colorClass}
        activeBg={ALL_CATEGORIES_ICON.bgClass}
        activeRing={ALL_CATEGORIES_ICON.borderClass}
        isSelected={selectedListingType == null}
        disabled={disabled}
        onClick={() => onListingTypeSelect(null)}
      />

      {ADS_LISTING_TYPE_OPTIONS.map(({ value, style }) => {
        const isSelected = selectedListingType === value;

        return (
          <ListingTypeButton
            key={value}
            label={style.label}
            icon={style.icon}
            iconClass={style.textClass}
            activeBg={style.bgClass}
            activeRing={style.borderClass}
            isSelected={isSelected}
            disabled={disabled}
            onClick={() => onListingTypeSelect(isSelected ? null : value)}
          />
        );
      })}

      {onShowMore ? (
        <ListingTypeButton
          label="بیشتر"
          icon={MORE_CATEGORIES_ICON.icon}
          iconClass={MORE_CATEGORIES_ICON.colorClass}
          activeBg={MORE_CATEGORIES_ICON.bgClass}
          activeRing={MORE_CATEGORIES_ICON.borderClass}
          isSelected={false}
          disabled={disabled}
          onClick={onShowMore}
        />
      ) : null}
    </nav>
  );
};

const ListingTypeButton = ({
  label,
  icon: Icon,
  iconClass,
  activeBg,
  activeRing,
  isSelected,
  disabled,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  iconClass: string;
  activeBg: string;
  activeRing: string;
  isSelected: boolean;
  disabled?: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    aria-pressed={isSelected}
    title={label}
    className={cn(
      "flex flex-col items-center gap-1.5 rounded-lg py-1 transition-opacity",
      disabled ? "pointer-events-none opacity-60" : "active:opacity-75",
    )}
  >
    <span
      className={cn(
        "flex size-10 items-center justify-center rounded-lg transition-colors",
        isSelected ? cn(activeBg, "ring-1", activeRing) : "bg-gray-50",
      )}
    >
      <Icon
        size={17}
        strokeWidth={1.5}
        className={cn(iconClass, !isSelected && "opacity-75")}
      />
    </span>

    <span
      className={cn(
        "text-center text-[11px] leading-tight",
        isSelected ? "font-semibold text-gray-900" : "font-medium text-gray-600",
      )}
    >
      {label}
    </span>
  </button>
);
