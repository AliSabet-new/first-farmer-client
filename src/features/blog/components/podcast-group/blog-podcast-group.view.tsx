"use client";

import Link from "next/link";
import { Clock, Headphones, Mic2, Play } from "lucide-react";

import { Image } from "@/components/app-image";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import { useBlogPodcastGroupDetail } from "@/features/blog/api/use-blog-podcast-groups.api";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { cn } from "@/lib/utils";
import { useDurableDetailLoading } from "@/providers/durable-query-cache-provider";

import "./blog-podcast-group.css";

type BlogPodcastGroupViewProps = {
  slug: string;
};

const formatDuration = (seconds: number | null) => {
  if (!seconds || seconds <= 0) return null;
  return `${Math.max(1, Math.round(seconds / 60)).toLocaleString("fa-IR")} دقیقه`;
};

const episodeMeta = (item: BlogPostItem) => {
  const parts: string[] = [];
  if (item.episodeNumber) parts.push(`قسمت ${item.episodeNumber.toLocaleString("fa-IR")}`);
  const duration = formatDuration(item.durationSeconds);
  if (duration) parts.push(duration);
  if (item.guestName) parts.push(item.guestName);
  else if (item.hostName) parts.push(item.hostName);
  return parts.join(" • ");
};

export const BlogPodcastGroupView = ({ slug }: BlogPodcastGroupViewProps) => {
  const goBack = useNavigateBack("/blog");
  const { group, isLoading } = useBlogPodcastGroupDetail(slug);
  const showLoading = useDurableDetailLoading(Boolean(group), isLoading);

  if (showLoading) {
    return (
      <div className="blog-podcast-group-shell fixed inset-0 z-[80] overflow-y-auto bg-[#0d130f]">
        <div className="mx-auto min-h-full max-w-md animate-pulse px-5 pb-10 pt-6">
          <div className="mb-6 h-10 w-10 rounded-full bg-[#16221a]" />
          <div className="mx-auto mb-5 size-40 rounded-[2rem] bg-[#16221a]" />
          <div className="mx-auto mb-3 h-6 w-2/3 rounded bg-[#16221a]" />
          <div className="mx-auto mb-8 h-4 w-1/2 rounded bg-[#1e2e23]" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-20 rounded-2xl bg-[#16221a]/80" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#0d130f] px-6 text-center text-gray-200">
        <p className="text-sm font-semibold">گروه پادکست پیدا نشد</p>
        <button
          type="button"
          onClick={goBack}
          className="mt-4 text-sm font-semibold text-[#4ade80]"
        >
          بازگشت
        </button>
      </div>
    );
  }

  const latest = group.episodes[group.episodes.length - 1] ?? group.episodes[0] ?? null;

  return (
    <div
      dir="rtl"
      className={cn(
        "blog-podcast-group-shell fixed inset-0 z-[80] overflow-y-auto overscroll-y-contain",
        "bg-[#0d130f] text-gray-100 selection:bg-[#22c55e] selection:text-white",
      )}
    >
      <div className="relative mx-auto flex min-h-full w-full max-w-md flex-col overflow-x-hidden border-x border-[#273c2d]/30 bg-gradient-to-b from-[#132218] via-[#0d130f] to-[#0b100d] pb-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_rgba(34,197,94,0.18),_transparent_70%)]"
        />

        <header className="sticky top-0 z-40 flex items-center justify-between px-5 pb-3 pt-4 backdrop-blur-[14px]">
          <button
            type="button"
            aria-label="بازگشت"
            onClick={goBack}
            className="flex size-10 items-center justify-center rounded-full border border-[#273c2d] bg-[#16221a]/90 text-gray-300 transition active:scale-95 hover:bg-[#1e2e23]"
          >
            <svg className="size-5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M15.75 19.5L8.25 12l7.5-7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="flex items-center gap-1.5 rounded-full border border-[#22c55e]/20 bg-[#22c55e]/10 px-3 py-1 text-[11px] font-semibold text-[#4ade80]">
            <Headphones className="size-3.5" />
            سری پادکست
          </div>
          <span className="size-10" aria-hidden />
        </header>

        <main className="relative z-10 px-5 pt-2">
          <section className="mb-6 flex flex-col items-center text-center">
            <div className="group relative mb-5 size-44 overflow-hidden rounded-[2rem] border-2 border-[#22c55e]/30 shadow-[0_20px_50px_rgba(34,197,94,0.18)] sm:size-52">
              <div
                aria-hidden
                className="absolute -inset-6 -z-10 rounded-full bg-[#22c55e]/20 blur-2xl transition group-hover:bg-[#22c55e]/30"
              />
              {group.coverImageUrl ? (
                <Image
                  src={group.coverImageUrl}
                  alt={group.title}
                  fill
                  priority
                  sizes="208px"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-gradient-to-br from-emerald-800 to-emerald-950 text-5xl font-bold">
                  {group.title.charAt(0) || "پ"}
                </div>
              )}
            </div>

            <h1 className="text-2xl font-bold leading-snug tracking-tight text-white">{group.title}</h1>
            {group.description ? (
              <p className="mt-2 max-w-sm text-xs leading-6 text-gray-400">{group.description}</p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-gray-400">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#273c2d] bg-[#16221a]/70 px-2.5 py-1">
                <Mic2 className="size-3.5 text-[#4ade80]" />
                {group.episodeCount.toLocaleString("fa-IR")} قسمت
              </span>
            </div>

            {latest ? (
              <Link
                href={blogPostDetailPath(latest.id)}
                className="blog-podcast-group-cta mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-[#16a34a] to-[#4ade80] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#22c55e]/25 transition hover:scale-[1.02] active:scale-95"
              >
                <Play className="size-4 fill-current" />
                شروع از جدیدترین قسمت
              </Link>
            ) : null}
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-gray-200">
                <span className="h-3.5 w-1.5 rounded-sm bg-[#22c55e]" />
                انتخاب قسمت
              </h2>
            </div>

            <div className="space-y-2.5">
              {[...group.episodes].reverse().map((item, index) => {
                const isLatest = index === 0;
                return (
                  <Link
                    key={item.id}
                    href={blogPostDetailPath(item.id)}
                    className={cn(
                      "blog-podcast-group-episode group flex items-center gap-3 rounded-2xl border p-3 transition",
                      "border-[#273c2d] bg-[#16221a]/70 hover:border-[#22c55e]/35 hover:bg-[#16221a]",
                      isLatest && "border-[#22c55e]/35 bg-[#22c55e]/8",
                    )}
                  >
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#1e2e23]">
                      {item.coverImageUrl ? (
                        <Image
                          src={item.coverImageUrl}
                          alt={item.title}
                          fill
                          sizes="56px"
                          className="object-cover transition duration-500 group-hover:scale-110"
                        />
                      ) : null}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <Play className="size-4 fill-white text-white" />
                      </div>
                      {item.episodeNumber ? (
                        <span className="absolute bottom-1 left-1 rounded bg-black/65 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          {item.episodeNumber.toLocaleString("fa-IR")}
                        </span>
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-0.5 flex items-center gap-2">
                        {isLatest ? (
                          <span className="rounded-md bg-[#22c55e]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#4ade80]">
                            جدید
                          </span>
                        ) : null}
                        <h3 className="truncate text-xs font-semibold text-gray-100 group-hover:text-white">
                          {item.title}
                        </h3>
                      </div>
                      {episodeMeta(item) ? (
                        <p className="truncate text-[10px] text-gray-400">{episodeMeta(item)}</p>
                      ) : null}
                    </div>

                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#273c2d] bg-[#0d130f]/60 text-gray-400 transition group-hover:border-[#22c55e]/40 group-hover:text-[#4ade80]">
                      <Clock className="size-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
