"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Loader2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessFollowersList } from "@/features/business-follows/api/use-business-follow-list.api";
import { useFollowUser } from "@/features/follows/api/use-follow-user.api";
import type { BusinessFollowPeerUser } from "@/features/business-follows/api/business-follows.types";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { BadgeCheck, UserCheck, UserPlus } from "lucide-react";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";

type BusinessFollowersListPageViewProps = {
  businessId: number;
  businessSlug: string;
  title?: string;
};

const FollowerRow = ({
  user,
  backlink,
}: {
  user: BusinessFollowPeerUser;
  backlink: string;
}) => {
  const { isFollowing, isPending, isSelf, toggle } = useFollowUser(user.id, backlink);
  const href = isSelf ? "/profile" : `/users/${user.id}`;
  const avatarUrl = resolveStorageUrl(user.avatar);

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Link href={href} className="shrink-0">
        <Avatar className="size-11">
          {avatarUrl ? (
            <AvatarImage src={avatarUrl} alt="" className="object-cover" />
          ) : null}
          <AvatarFallback className="bg-primary/10 text-sm font-bold text-primary">
            {profileInitials(user)}
          </AvatarFallback>
        </Avatar>
      </Link>
      <Link href={href} className="min-w-0 flex-1 text-right">
        <span className="inline-flex max-w-full items-center gap-1">
          <span className="truncate text-sm font-semibold text-foreground">
            {profileDisplayName(user)}
          </span>
          {user.isVerified ? (
            <BadgeCheck className="size-3.5 shrink-0 text-secondary" />
          ) : null}
        </span>
      </Link>
      {!isSelf ? (
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          onClick={toggle}
          variant={isFollowing ? "outline" : "default"}
          className={cn(
            "shrink-0 gap-1 rounded-xl",
            isFollowing && "border-primary/30 text-primary",
          )}
        >
          {isFollowing ? <UserCheck className="size-3.5" /> : <UserPlus className="size-3.5" />}
          {isFollowing ? "دنبال‌شده" : "دنبال کردن"}
        </Button>
      ) : null}
    </div>
  );
};

export const BusinessFollowersListPageView = ({
  businessId,
  businessSlug,
  title = "دنبال‌کنندگان فروشگاه",
}: BusinessFollowersListPageViewProps) => {
  const goBack = useNavigateBack("/profile");
  const backlink = `/businesses/${businessSlug}/followers`;
  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const isAuthenticated = Boolean(profile?.id);

  useEffect(() => {
    if (!isProfileLoading && !isAuthenticated) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(backlink)}`;
    }
  }, [backlink, isAuthenticated, isProfileLoading]);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useBusinessFollowersList(businessId, { enabled: isAuthenticated });

  const items = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-muted/30 pb-10" dir="rtl">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-border bg-background px-3 py-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex size-9 items-center justify-center rounded-xl text-muted-foreground"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </button>
        <h1 className="text-base font-bold text-foreground">{title}</h1>
      </header>

      {isProfileLoading || isLoading ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          خطا در دریافت لیست
        </p>
      ) : items.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          هنوز کسی این فروشگاه را دنبال نکرده
        </p>
      ) : (
        <div className="divide-y divide-border overflow-hidden border-y border-border bg-card">
          {items.map((item) => (
            <FollowerRow
              key={`business-follower-${item.id}`}
              user={item.user}
              backlink={backlink}
            />
          ))}
        </div>
      )}

      {hasNextPage ? (
        <div className="flex justify-center px-4 py-4">
          <Button
            type="button"
            variant="outline"
            disabled={isFetchingNextPage}
            onClick={() => void fetchNextPage()}
            className="rounded-xl"
          >
            {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : "بیشتر"}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
