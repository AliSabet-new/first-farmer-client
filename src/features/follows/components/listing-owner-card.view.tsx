"use client";

import Link from "next/link";
import {
  BadgeCheck,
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
import { buildBusinessPublicHref } from "@/features/businesses/business-kind";
import { cn } from "@/lib/utils";

type ListingOwnerCardProps = {
  owner: ListingOwner;
  backlink: string;
  className?: string;
  label?: string;
  business?: SellerBusinessPreview | null;
  /** Ads and products open the public profile instead of following from the listing. */
  profileLink?: boolean;
};

export const ListingOwnerCard = ({
  owner,
  backlink,
  className,
  label = "فروشنده",
  business,
  profileLink = false,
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
  const badges = business?.badges?.length
    ? business.badges
    : (owner.sellerBadges ?? []);

  if (business) {
    const businessName = business.name?.trim() || "تأمین‌کننده";
    const businessVerified = (business.trustLevel ?? 0) >= 2;
    const businessHref = buildBusinessPublicHref(
      business.slug,
      business.kind === "INPUTS" || business.kind === "EQUIPMENT"
        ? business.kind
        : "PRODUCT",
    );
    return (
      <section className={cn("mx-3 mt-5 border-y border-border", className)}>
        <Link
          href={businessHref}
          className="flex items-start gap-3 py-4 transition hover:bg-muted/30"
        >
          <div className="min-w-0 flex-1 text-right">
            <p className="text-[11px] text-muted-foreground">عرضه توسط:</p>
            <span className="mt-1 inline-flex max-w-full items-center gap-1">
              <span className="truncate text-sm font-semibold text-foreground">
                {businessName}
              </span>
              {businessVerified ? (
                <BadgeCheck
                  className="size-3.5 shrink-0 text-secondary"
                  aria-label="تأیید شده"
                />
              ) : null}
            </span>
            <SellerBadgeChips badges={badges} size="md" className="mt-2" />
          </div>

          <ChevronLeft className="mt-5 size-4 shrink-0 text-muted-foreground" />
        </Link>
      </section>
    );
  }

  return (
    <section className={cn("mx-3 mt-5 border-y border-border", className)}>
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
          <SellerBadgeChips badges={badges} max={2} className="mt-1" />
        </div>

        {profileLink || isSelf ? (
          <Button
            asChild
            type="button"
            size="sm"
            variant="outline"
            className="h-9 shrink-0 rounded-lg px-3 text-xs"
          >
            <Link href={profileHref}>مشاهده پروفایل</Link>
          </Button>
        ) : (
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
        )}
      </div>
    </section>
  );
};
