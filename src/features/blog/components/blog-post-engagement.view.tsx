"use client";

import { Bookmark, Eye, Share2 } from "lucide-react";
import type { MouseEvent } from "react";
import { toast } from "sonner";

import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import { buildBlogShareMessage } from "@/features/blog/blog-share";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { isAdminRole } from "@/features/profile/profile.utils";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { cn } from "@/lib/utils";
import { useSession } from "@/providers/session-provider";

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

export const BlogPostViews = ({ count }: { count: number }) => (
  <span className="inline-flex h-6 items-center gap-0.5 leading-none text-foreground">
    <Eye className="size-3 text-foreground" strokeWidth={1.8} />
    <span className="text-[12px] font-bold leading-none text-foreground">
      {toFaDigits(count)}
    </span>
  </span>
);

export const BlogPostShareButton = ({
  postId,
  title,
}: {
  postId: number;
  title: string;
}) => {
  const onClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const url = `${window.location.origin}${blogPostDetailPath(postId)}`;
    const text = buildBlogShareMessage(title, url);

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }

      await navigator.clipboard.writeText(text);
      toast.success("متن اشتراک کپی شد");
    } catch {
      // User dismissed the native share sheet.
    }
  };

  return (
    <button
      type="button"
      onClick={(event) => void onClick(event)}
      aria-label="اشتراک‌گذاری"
      className="flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
    >
      <Share2 className="size-3.5" strokeWidth={1.8} />
    </button>
  );
};

export const BlogPostAudienceAction = ({
  postId,
  title,
  viewCount,
}: {
  postId: number;
  title: string;
  viewCount: number;
}) => {
  const { hasSession } = useSession();
  const { data: profile, isPending } = useProfile();

  if (hasSession && isPending) {
    return <span className="size-6 shrink-0" aria-hidden />;
  }

  if (isAdminRole(profile?.role)) {
    return <BlogPostViews count={viewCount} />;
  }

  return <BlogPostShareButton postId={postId} title={title} />;
};

export const BlogPostSaveButton = ({ postId }: { postId: number }) => {
  const detailPath = blogPostDetailPath(postId);
  const { isSaved, isPending, toggle } = useSavedItem("ARTICLE", postId, detailPath);

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isPending}
      aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
      className="flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted disabled:opacity-60"
    >
      <Bookmark
        className={cn("size-3.5", isSaved && "fill-red-600 text-red-600")}
        strokeWidth={1.8}
      />
    </button>
  );
};
