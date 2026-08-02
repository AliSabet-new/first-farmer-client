"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  ChevronLeft,
  UserCheck,
  UserPlus,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useFollowUser } from "@/features/follows/api/use-follow-user.api";
import type { ListingOwner } from "@/features/follows/api/follows.types";
import { SellerBadgeChips } from "@/features/listing-detail/components/seller-badge-chips.view";
import type { SellerBusinessPreview } from "@/features/listing-detail/seller-badge.types";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

type ListingOwnerCardProps = {
  owner: ListingOwner;
  backlink: string;
  className?: string;
  label?: string;
  /** Optional supplier business — rendered in the same card. */
  business?: SellerBusinessPreview | null;
  businessLabel?: string;
};

export const ListingOwnerCard = ({
  owner,
  backlink,
  className,
  label = "فروشنده",
  business,
  businessLabel = "فروشگاه",
}: ListingOwnerCardProps) => {
  const profileLike = {
    firstName: owner.firstName,
    lastName: owner.lastName,
  };
  const displayName = profileDisplayName(profileLike);
  const avatarUrl = resolveStorageUrl(owner.avatar);
  const { isFollowing, isPending, isSelf, toggle } = useFollowUser(
    owner.id,
    backlink,
  );
  const profileHref = isSelf ? "/profile" : `/users/${owner.id}`;

  const businessName = business?.name?.trim() || "فروشگاه";
  const businessLogoUrl = resolveStorageUrl(business?.logoPath);
  const businessVerified = (business?.trustLevel ?? 0) >= 2;
  const badges = business?.badges?.length
    ? business.badges
    : (owner.sellerBadges ?? []);

  return (
    <section
      className={cn("mx-3 mt-5 border-y border-border", className)}
    >
      <div className="flex items-center gap-3 py-4">
        <Link href={profileHref} className="shrink-0">
          <Avatar className="size-12">
            {avatarUrl ? (
              <AvatarImage src={avatarUrl} alt="" className="object-cover" />
            ) : null}
            <AvatarFallback className="bg-muted text-sm font-semibold text-muted-foreground">
              {profileInitials(profileLike)}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="min-w-0 flex-1 text-right">
          <p className="text-[11px] text-muted-foreground">{label}</p>
          <Link
            href={profileHref}
            className="mt-0.5 inline-flex max-w-full items-center gap-1"
          >
            <span className="truncate text-sm font-semibold text-foreground">
              {displayName}
            </span>
            {owner.isVerified ? (
              <BadgeCheck
                className="size-3.5 shrink-0 text-secondary"
                aria-label="تأیید شده"
              />
            ) : null}
          </Link>
          {!business ? (
            <SellerBadgeChips badges={badges} max={2} className="mt-1" />
          ) : null}
        </div>

        {!isSelf ? (
          <Button
            type="button"
            size="sm"
            disabled={isPending}
            onClick={toggle}
            variant={isFollowing ? "outline" : "default"}
            className="h-9 shrink-0 rounded-lg px-3 text-xs"
          >
            {isFollowing ? (
              <UserCheck className="size-3.5" />
            ) : (
              <UserPlus className="size-3.5" />
            )}
            {isFollowing ? "دنبال‌شده" : "دنبال کردن"}
          </Button>
        ) : (
          <Link href={profileHref} className="text-xs font-medium text-primary">
            پروفایل
          </Link>
        )}
      </div>

      {business ? (
        <Link
          href={`/businesses/${business.slug}`}
          className="flex items-center gap-3 border-t border-border py-4 transition hover:bg-muted/30"
        >
          <Avatar className="size-12 shrink-0">
            {businessLogoUrl ? (
              <AvatarImage
                src={businessLogoUrl}
                alt=""
                className="object-cover"
              />
            ) : null}
            <AvatarFallback className="bg-muted text-sm font-semibold text-muted-foreground">
              {profileInitials({ firstName: businessName })}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 text-right">
            <p className="text-[11px] text-muted-foreground">{businessLabel}</p>
            <span className="mt-0.5 inline-flex max-w-full items-center gap-1">
              <span className="truncate text-sm font-semibold text-foreground">
                {businessName}
              </span>
              {businessVerified ? (
                <BadgeCheck
                  className="size-3.5 shrink-0 text-secondary"
                  aria-label="تأیید شده"
                />
              ) : (
                <Building2 className="size-3.5 shrink-0 text-muted-foreground/70" />
              )}
            </span>
            <SellerBadgeChips badges={badges} max={2} className="mt-1" />
          </div>

          <ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      ) : null}
    </section>
  );
};
