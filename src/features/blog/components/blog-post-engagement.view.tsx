"use client";

import { Bookmark, Eye } from "lucide-react";
import type { MouseEvent } from "react";

import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { cn } from "@/lib/utils";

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
