"use client";

import Link from "next/link";
import { BadgeCheck, UserCheck, UserPlus } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useFollowUser } from "@/features/follows/api/use-follow-user.api";
import type { ListingOwner } from "@/features/follows/api/follows.types";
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
};

export const ListingOwnerCard = ({
  owner,
  backlink,
  className,
  label = "فروشنده",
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

  return (
    <section
      className={cn(
        "mx-3 mt-5 flex items-center gap-3 border-y border-border py-4",
        className,
      )}
    >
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
          {isFollowing ? "دنبال‌شده" : "دنبال‌کننده"}
        </Button>
      ) : (
        <Link href={profileHref} className="text-xs font-medium text-primary">
          پروفایل
        </Link>
      )}
    </section>
  );
};
