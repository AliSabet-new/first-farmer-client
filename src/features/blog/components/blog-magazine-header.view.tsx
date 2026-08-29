"use client";

import { ChevronDown, LayoutGrid } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Z_INDEX } from "@/constants";
import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import { sortMagazineTags } from "@/features/blog/blog-tag.helpers";
import { getBlogTagIcon } from "@/features/blog/components/blog-tag-icon.utils";

type BlogMagazineHeaderProps = {
  tags: BlogTagApiItem[];
  onSelectTag: (slug: string) => void;
};

export const BlogMagazineHeader = ({ tags, onSelectTag }: BlogMagazineHeaderProps) => {
  const visibleTags = sortMagazineTags(tags).filter(
    (tag) => (tag.postCount ?? 0) > 0 || Boolean(tag.coverImageUrl),
  );

  return (
    <section className="flex items-center justify-between gap-3 px-4 pb-2 pt-4">
      <div>
        <h1 className="text-base font-bold text-gray-900">مجله اول کشاورز</h1>
        <p className="mt-0.5 text-[11px] text-gray-500">
          دانش و تجربه برای کشاورزی بهتر
        </p>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={visibleTags.length === 0}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[10px] text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:border-emerald-300 data-[state=open]:bg-emerald-50 data-[state=open]:text-emerald-800"
          >
            <LayoutGrid className="size-3.5" />
            همه موضوعات
            <ChevronDown className="size-3.5" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          side="bottom"
          sideOffset={6}
          className="max-h-[min(60vh,320px)] w-[min(calc(100vw-2rem),280px)] overflow-y-auto rounded-xl p-1"
          style={{ zIndex: Z_INDEX.overlay }}
        >
          {visibleTags.map((tag) => {
            const { Icon, className } = getBlogTagIcon(tag);

            return (
              <DropdownMenuItem
                key={tag.id}
                onClick={() => onSelectTag(tag.slug)}
                className="gap-2.5 rounded-lg py-2.5 text-xs text-gray-800"
              >
                <Icon className={`size-4 ${className}`} strokeWidth={2} />
                <span className="min-w-0 flex-1 truncate">{tag.name}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </section>
  );
};
