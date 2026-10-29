"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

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
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

export type ArticleEpisodePickerItem = {
  id: number;
  title: string;
  episodeNumber: number | null;
  coverImageUrl: string | null;
};

type AdminArticleEpisodePickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (item: ArticleEpisodePickerItem) => void;
  excludeId?: number | null;
  title?: string;
  description?: string;
};

const PAGE_SIZE = 20;

export const AdminArticleEpisodePicker = ({
  open,
  onOpenChange,
  onSelect,
  excludeId = null,
  title = "انتخاب قسمت پادکست",
  description = "مقاله/قسمت مرتبط را برای لینک کردن انتخاب کنید.",
}: AdminArticleEpisodePickerProps) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const listQuery = useQuery({
    queryKey: ["admin", "articles", "episode-picker", page, debouncedSearch],
    enabled: open,
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("articles", {
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        sort: "createdAt",
        order: "desc",
      });
      return response.data;
    },
    staleTime: 20_000,
  });

  const rows = useMemo(() => {
    const data = listQuery.data?.data ?? [];
    return data
      .map((row): ArticleEpisodePickerItem | null => {
        const id = Number(row.id);
        if (!Number.isFinite(id) || id <= 0) return null;
        if (excludeId != null && id === excludeId) return null;
        const coverPath =
          typeof row.coverImagePath === "string" && row.coverImagePath.trim()
            ? row.coverImagePath.trim()
            : null;
        return {
          id,
          title: String(row.title ?? "").trim() || `مقاله ${id}`,
          episodeNumber:
            row.episodeNumber != null && Number(row.episodeNumber) > 0
              ? Math.trunc(Number(row.episodeNumber))
              : null,
          coverImageUrl: coverPath ? resolveStorageUrl(coverPath) : null,
        };
      })
      .filter((item): item is ArticleEpisodePickerItem => Boolean(item));
  }, [listQuery.data, excludeId]);

  const pagination = listQuery.data?.pagination;
  const hasNext = Boolean(pagination?.hasNextPage);
  const hasPrev = page > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setSearch("");
          setDebouncedSearch("");
          setPage(0);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[85vh] max-w-lg flex-col gap-0 overflow-hidden p-0" dir="rtl">
        <DialogHeader className="border-b px-5 py-4 text-right">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="border-b px-5 py-3">
          <form
            className="relative"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(0);
              setDebouncedSearch(search.trim());
            }}
          >
            <Search className="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجو در عنوان…"
              className="pe-9"
            />
          </form>
        </div>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
          {listQuery.isLoading ? (
            <p className="px-2 py-8 text-center text-sm text-muted-foreground">در حال بارگذاری…</p>
          ) : rows.length === 0 ? (
            <p className="px-2 py-8 text-center text-sm text-muted-foreground">مقاله‌ای پیدا نشد</p>
          ) : (
            rows.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onOpenChange(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border border-border/70 bg-card p-3 text-right transition",
                  "hover:border-emerald-500/40 hover:bg-emerald-500/5",
                )}
              >
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {item.coverImageUrl ? (
                    <Image src={item.coverImageUrl} alt={item.title} fill sizes="48px" className="object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-sm font-bold text-muted-foreground">
                      {item.title.charAt(0) || "پ"}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    #{item.id}
                    {item.episodeNumber
                      ? ` · قسمت ${item.episodeNumber.toLocaleString("fa-IR")}`
                      : ""}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t px-4 py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!hasPrev || listQuery.isFetching}
            onClick={() => setPage((value) => Math.max(0, value - 1))}
          >
            قبلی
          </Button>
          <span className="text-xs text-muted-foreground">
            صفحه {(page + 1).toLocaleString("fa-IR")}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!hasNext || listQuery.isFetching}
            onClick={() => setPage((value) => value + 1)}
          >
            بعدی
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
