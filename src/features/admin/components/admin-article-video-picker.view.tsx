"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clapperboard, Search } from "lucide-react";

import { Image } from "@/components/app-image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/features/admin/api/admin.api";
import { formatVideoDuration } from "@/features/video/utils/video-format.utils";
import { persianIncludes } from "@/lib/persian-search";
import { cn } from "@/lib/utils";

export type ArticleVideoPickerItem = {
  publicId: string;
  title: string | null;
  thumbnailUrl: string | null;
  mp4Url: string | null;
  playerUrl: string | null;
  durationSec: number | null;
  publishedAt: string | null;
};

type AdminArticleVideoPickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (video: ArticleVideoPickerItem) => void;
};

const PAGE_SIZE = 24;

export const AdminArticleVideoPicker = ({
  open,
  onOpenChange,
  onSelect,
}: AdminArticleVideoPickerProps) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const listQuery = useQuery({
    queryKey: ["admin", "videos", "article-picker", page],
    enabled: open,
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("videos", {
        page,
        limit: PAGE_SIZE,
        status: "ready",
      });
      return response.data;
    },
    staleTime: 30_000,
  });

  const rows = useMemo(() => {
    const data = listQuery.data?.data ?? [];
    return data
      .map((row): ArticleVideoPickerItem | null => {
        const publicId = String(row.publicId ?? "").trim();
        if (!publicId) return null;
        return {
          publicId,
          title: row.title != null ? String(row.title) : null,
          thumbnailUrl: row.thumbnailUrl != null ? String(row.thumbnailUrl) : null,
          mp4Url: row.mp4Url != null ? String(row.mp4Url) : null,
          playerUrl: row.playerUrl != null ? String(row.playerUrl) : null,
          durationSec:
            row.durationSec != null && Number.isFinite(Number(row.durationSec))
              ? Number(row.durationSec)
              : null,
          publishedAt: row.publishedAt != null ? String(row.publishedAt) : null,
        };
      })
      .filter((item): item is ArticleVideoPickerItem => Boolean(item));
  }, [listQuery.data]);

  const filtered = useMemo(() => {
    const q = search.trim();
    if (!q) return rows;
    return rows.filter((row) => persianIncludes(row.title ?? "", q));
  }, [rows, search]);

  const pagination = listQuery.data?.pagination;
  const hasNext = Boolean(pagination?.hasNextPage);
  const hasPrev = page > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setSearch("");
          setPage(0);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[85vh] max-w-2xl flex-col gap-0 overflow-hidden p-0" dir="rtl">
        <DialogHeader className="border-b px-5 py-4 text-right">
          <DialogTitle>درج ویدیو در مقاله</DialogTitle>
          <DialogDescription>
            یک ویدیوی آماده از کتابخانه را انتخاب کنید تا داخل متن مقاله قرار بگیرد.
          </DialogDescription>
        </DialogHeader>

        <div className="border-b px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجو در عنوان…"
              className="pe-9"
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {listQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="animate-pulse overflow-hidden rounded-xl border bg-muted/40">
                  <div className="aspect-video bg-muted" />
                  <div className="space-y-2 p-2.5">
                    <div className="h-3 w-3/4 rounded bg-muted" />
                    <div className="h-3 w-1/2 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {!listQuery.isLoading && filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-sm text-muted-foreground">
              <Clapperboard className="size-8 opacity-50" />
              <p>ویدیوی آماده‌ای یافت نشد.</p>
              <p className="text-xs">ابتدا از بخش ویدیوها آپلود و پردازش را کامل کنید.</p>
            </div>
          ) : null}

          {!listQuery.isLoading && filtered.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {filtered.map((video) => {
                const duration = formatVideoDuration(video.durationSec);
                const isPublished = Boolean(video.publishedAt);

                return (
                  <button
                    key={video.publicId}
                    type="button"
                    onClick={() => {
                      onSelect(video);
                      onOpenChange(false);
                      setSearch("");
                      setPage(0);
                    }}
                    className={cn(
                      "group overflow-hidden rounded-xl border border-border bg-background text-right shadow-sm transition",
                      "hover:border-emerald-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40",
                    )}
                  >
                    <div className="relative aspect-video overflow-hidden bg-slate-900">
                      {video.thumbnailUrl ? (
                        <Image
                          src={video.thumbnailUrl}
                          alt=""
                          fill
                          sizes="200px"
                          unoptimized
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="absolute inset-0 flex items-center justify-center text-white/50">
                          <Clapperboard className="size-7" />
                        </span>
                      )}
                      {duration ? (
                        <span className="absolute bottom-1.5 inset-s-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          {duration}
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          "absolute inset-e-1.5 top-1.5 rounded px-1.5 py-0.5 text-[9px] font-semibold",
                          isPublished
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-500 text-white",
                        )}
                      >
                        {isPublished ? "منتشر" : "پیش‌نویس"}
                      </span>
                    </div>
                    <div className="space-y-0.5 p-2.5">
                      <p className="line-clamp-2 text-[12px] font-medium leading-snug text-foreground">
                        {video.title?.trim() || "بدون عنوان"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 border-t px-5 py-3">
          <p className="text-[11px] text-muted-foreground">
            صفحه {(page + 1).toLocaleString("fa-IR")}
            {pagination?.totalPages
              ? ` از ${pagination.totalPages.toLocaleString("fa-IR")}`
              : ""}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!hasPrev || listQuery.isFetching}
              onClick={() => setPage((prev) => Math.max(0, prev - 1))}
            >
              قبلی
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!hasNext || listQuery.isFetching}
              onClick={() => setPage((prev) => prev + 1)}
            >
              بعدی
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
