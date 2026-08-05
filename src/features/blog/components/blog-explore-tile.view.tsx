"use client";

import { Play } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";

import { blogTagPath } from "@/features/blog/api/blog.utils";
import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import {
  resolveBlogCategoryTone,
  type BlogCategoryBadgeTone,
} from "@/features/blog/components/blog-category-badge.utils";
import { cn } from "@/lib/utils";

type BlogExploreTileProps = {
  tag: BlogTagApiItem;
  variant?: "hero" | "square" | "banner";
  priority?: boolean;
  /** Stretch to fill a sized parent (used by structured mosaic hero cell). */
  fill?: boolean;
};

const TONE_GRADIENT: Record<BlogCategoryBadgeTone, string> = {
  news: "from-emerald-600 to-emerald-950",
  video: "from-sky-500 to-sky-950",
  tutorial: "from-violet-500 to-violet-950",
  experience: "from-orange-400 to-orange-950",
  analysis: "from-teal-500 to-teal-950",
  default: "from-stone-500 to-stone-900",
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

const isVideoTag = (tag: BlogTagApiItem) => {
  if (resolveBlogCategoryTone(tag.name) === "video") return true;
  const slug = tag.slug?.toLowerCase() ?? "";
  const name = tag.name?.toLowerCase() ?? "";
  return (
    slug.includes("video") ||
    name.includes("ویدیو") ||
    name.includes("ویدئو") ||
    name.includes("video")
  );
};

export const BlogExploreTile = ({
  tag,
  variant = "square",
  priority = false,
  fill = false,
}: BlogExploreTileProps) => {
  const tone = resolveBlogCategoryTone(tag.name);
  const count = tag.postCount ?? 0;
  const isBanner = variant === "banner";
  const isHero = variant === "hero";
  const iconUrl = tag.iconUrl?.trim() || null;
  const showVideoPlay = !iconUrl && isVideoTag(tag);
  const showCenterBadge = Boolean(iconUrl || showVideoPlay);

  return (
    <Link
      href={blogTagPath(tag.slug)}
      className={cn(
        "group relative block overflow-hidden bg-stone-200",
        fill ? "size-full" : null,
        !fill && isHero && "min-h-[220px]",
        !fill && variant === "square" && "aspect-square",
        isBanner && "w-full aspect-[2.35/1]",
      )}
    >
      {tag.coverImageUrl ? (
        <Image
          src={tag.coverImageUrl}
          alt={tag.name}
          fill
          sizes={isBanner || isHero ? "(max-width: 28rem) 100vw, 28rem" : "33vw"}
          aboveFold={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] group-active:scale-[1.02]"
        />
      ) : (
        <div className={cn("absolute inset-0 bg-linear-to-br", TONE_GRADIENT[tone])} />
      )}

      <div
        className={cn(
          "absolute inset-0",
          isBanner
            ? "bg-linear-to-t from-black/75 via-black/35 to-black/20"
            : "bg-linear-to-t from-black/75 via-black/15 to-transparent",
        )}
      />

      {showCenterBadge ? (
        <div
          className={cn(
            "absolute inset-0 z-10 flex items-center justify-center pointer-events-none",
            isBanner ? "pb-8" : "pb-6",
          )}
        >
          <span
            className={cn(
              "flex items-center justify-center rounded-full bg-white/20 text-white shadow-lg ring-2 ring-white/35 backdrop-blur-md transition duration-300 group-hover:scale-105 group-active:scale-95",
              isBanner || isHero ? "size-12" : "size-9",
            )}
          >
            {iconUrl ? (
              <Image
                src={iconUrl}
                alt=""
                width={isBanner || isHero ? 28 : 22}
                height={isBanner || isHero ? 28 : 22}
                className="object-contain"
              />
            ) : (
              <Play
                size={isBanner || isHero ? 22 : 16}
                className="ms-0.5 fill-white"
              />
            )}
          </span>
        </div>
      ) : null}

      {isBanner ? (
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-1 px-4 pb-3.5 pt-8">
          <h3 className="text-[15px] font-extrabold tracking-tight text-white drop-shadow">
            {tag.name}
          </h3>
          {count > 0 ? (
            <p className="text-[11px] font-medium text-white/75">
              {toFaDigits(count)} مطلب
            </p>
          ) : null}
        </div>
      ) : (
        <div className={cn("absolute inset-x-0 bottom-0 z-10", isHero ? "p-3.5" : "p-2")}>
          <h3
            className={cn(
              "line-clamp-2 font-extrabold leading-snug text-white drop-shadow-sm",
              isHero ? "text-[17px]" : "text-[12px]",
            )}
          >
            {tag.name}
          </h3>
          {count > 0 ? (
            <p
              className={cn(
                "mt-0.5 font-medium text-white/75",
                isHero ? "text-[11px]" : "text-[10px]",
              )}
            >
              {toFaDigits(count)} مطلب
            </p>
          ) : null}
        </div>
      )}
    </Link>
  );
};
