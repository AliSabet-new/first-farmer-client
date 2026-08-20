"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ChevronRight,
  Loader2,
  UserCheck,
  UserPlus,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFollowList } from "@/features/follows/api/use-follow-list.api";
import { useFollowUser } from "@/features/follows/api/use-follow-user.api";
import type { FollowPeerUser } from "@/features/follows/api/follows.types";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";

type FollowListPageViewProps = {
  kind: "followers" | "following";
  userId?: number;
  title: string;
  showFollowingTabs?: boolean;
};

const FollowRow = ({
  user,
  backlink,
}: {
  user: FollowPeerUser;
  backlink: string;
}) => {
  const { isFollowing, isPending, isSelf, toggle } = useFollowUser(
    user.id,
    backlink,
  );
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
          {isFollowing ? (
            <UserCheck className="size-3.5" />
          ) : (
            <UserPlus className="size-3.5" />
          )}
          {isFollowing ? "دنبال‌شده" : "دنبال کردن"}
        </Button>
      ) : null}
    </div>
  );
};

export const FollowListPageView = ({
  kind,
  userId,
  title,
  showFollowingTabs: _showFollowingTabs = false,
}: FollowListPageViewProps) => {
  const goBack = useNavigateBack("/profile");
  const backlink =
    userId != null ? `/users/${userId}/${kind}` : `/profile/${kind}`;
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
  } = useFollowList(kind, { userId, enabled: isAuthenticated });

  const items = data?.pages.flatMap((page) => page.data) ?? [];
  // Hidden until business APIs are ready
  // const businessesHref =
  //   userId != null
  //     ? `/users/${userId}/following?tab=businesses`
  //     : "/profile/following?tab=businesses";

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-muted/30 pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border bg-background">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex size-9 items-center justify-center rounded-xl text-muted-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="text-base font-bold text-foreground">{title}</h1>
        </div>
        {/* Hidden until business APIs are ready
        {showFollowingTabs && kind === "following" ? (
          <div className="mx-3 mb-3 grid grid-cols-2 gap-1 rounded-2xl bg-black/[0.035] p-1">
            <span className="rounded-xl bg-background py-2 text-center text-[12px] font-bold text-foreground shadow-sm">
              افراد
            </span>
            <Link
              href={businessesHref}
              className="rounded-xl py-2 text-center text-[12px] font-bold text-muted-foreground transition hover:text-foreground"
            >
کسب و کارها
            </Link>
          </div>
        ) : null}
        */}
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
          هنوز کسی اینجا نیست
        </p>
      ) : (
        <div className="divide-y divide-border overflow-hidden border-y border-border bg-card">
          {items.map((item) => (
            <FollowRow
              key={`${kind}-${item.id}`}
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
            {isFetchingNextPage ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "بیشتر"
            )}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
