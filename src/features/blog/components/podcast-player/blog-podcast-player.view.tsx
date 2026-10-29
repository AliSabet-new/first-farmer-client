"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import {
  Bookmark,
  Clock,
  Copy,
  Download,
  FileText,
  Mic2,
  Pause,
  Play,
  Share2,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Image } from "@/components/app-image";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import type { BlogPostDetailItem, BlogPostItem } from "@/features/blog/api/blog.types";
import {
  blogPodcastGroupPath,
  blogPostDetailPath,
  blogTagPath,
} from "@/features/blog/api/blog.utils";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { useVideoEmbed } from "@/features/video/api/use-video-embed.api";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { cn } from "@/lib/utils";

import "./blog-podcast-player.css";

type BlogPodcastPlayerViewProps = {
  post: BlogPostDetailItem;
  podcastTagSlug?: string | null;
};

const SPEEDS = [1, 1.25, 1.5, 1.75, 2] as const;

const formatClock = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "۰۰:۰۰";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}:${s.toLocaleString("fa-IR", {
    minimumIntegerDigits: 2,
  })}`;
};

const formatDurationChip = (seconds: number | null, fallbackMinutes: number) => {
  if (seconds && seconds > 0) {
    return `${Math.max(1, Math.round(seconds / 60)).toLocaleString("fa-IR")} دقیقه آموزش`;
  }
  return `${fallbackMinutes.toLocaleString("fa-IR")} دقیقه`;
};

const categoryFromTags = (post: BlogPostDetailItem) => {
  const tag =
    post.tags.find((item) => !/podcast|پادکست/i.test(`${item.slug} ${item.name}`)) ??
    post.tags[0] ??
    null;
  return tag?.name?.trim() || "پادکست تخصصی";
};

const toAbsoluteUrl = (value: string) => {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (typeof window === "undefined") return value;
  try {
    return new URL(value, window.location.origin).toString();
  } catch {
    return value;
  }
};

const buildPodcastShareMessage = (input: {
  title: string;
  excerpt: string | null;
  pageUrl: string;
  appDownloadUrl: string;
  episodeNumber: number | null;
  groupTitle: string | null;
}) => {
  const lines: string[] = [];
  if (input.groupTitle?.trim()) {
    lines.push(input.groupTitle.trim());
  }
  if (input.episodeNumber && input.episodeNumber > 0) {
    lines.push(`قسمت ${input.episodeNumber.toLocaleString("fa-IR")}`);
  }
  lines.push(input.title.trim());
  if (input.excerpt?.trim()) {
    lines.push(input.excerpt.trim());
  }
  lines.push("");
  lines.push(input.pageUrl);
  lines.push("");
  lines.push(`دانلود اپلیکیشن: ${input.appDownloadUrl}`);
  return lines.join("\n");
};

const episodeMetaLine = (item: BlogPostItem) => {
  const parts: string[] = [];
  if (item.hostName) parts.push(item.hostName);
  else if (item.guestName) parts.push(item.guestName);
  if (item.episodeNumber) parts.push(`قسمت ${item.episodeNumber.toLocaleString("fa-IR")}`);
  if (item.durationSeconds) {
    parts.push(`${Math.max(1, Math.round(item.durationSeconds / 60)).toLocaleString("fa-IR")} دقیقه`);
  }
  return parts.join(" • ");
};

export const BlogPodcastPlayerView = ({
  post,
  podcastTagSlug = null,
}: BlogPodcastPlayerViewProps) => {
  const goBack = useNavigateBack("/blog");
  const detailPath = blogPostDetailPath(post.id);
  const { isSaved, isPending: savePending, toggle: toggleSave } = useSavedItem(
    "ARTICLE",
    post.id,
    detailPath,
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAudio = Boolean(post.audioUrl);

  const needsClientEmbed =
    Boolean(post.videoPublicId) &&
    !post.videoPlayback?.hlsUrl &&
    !post.videoPlayback?.mp4Url &&
    !post.videoPlayback?.playerUrl;

  const embedQuery = useVideoEmbed(needsClientEmbed ? post.videoPublicId : null);

  const videoPlayback = useMemo(() => {
    if (
      post.videoPlayback &&
      (post.videoPlayback.hlsUrl || post.videoPlayback.mp4Url || post.videoPlayback.playerUrl)
    ) {
      return post.videoPlayback;
    }
    const embed = embedQuery.data;
    if (!embed?.publicId) return null;
    return {
      publicId: embed.publicId,
      playerUrl: embed.playerUrl ?? null,
      hlsUrl: embed.hlsUrl ?? null,
      mp4Url: embed.mp4Url ?? null,
      thumbnailUrl: embed.thumbnailUrl ?? null,
      durationSec: embed.durationSec ?? null,
    };
  }, [post.videoPlayback, embedQuery.data]);

  const canPlayVideo = Boolean(
    videoPlayback?.hlsUrl || videoPlayback?.mp4Url || videoPlayback?.playerUrl,
  );

  const previousEpisode = post.previousEpisode;
  const nextEpisode = post.nextEpisode;
  const linkedEpisodes = [nextEpisode, previousEpisode].filter(
    (item): item is BlogPostItem => Boolean(item),
  );

  const [audioPlaying, setAudioPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(post.durationSeconds ?? 0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const speed = SPEEDS[speedIndex] ?? 1;
  const categoryLabel = categoryFromTags(post);

  useEffect(() => {
    setAudioPlaying(false);
    setCurrentTime(0);
    setDuration(post.durationSeconds ?? 0);
    setSpeedIndex(0);
  }, [post.id, post.audioUrl, post.durationSeconds]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
  }, [speed, post.id]);

  useEffect(() => {
    if (!shareOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShareOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shareOpen]);

  const toggleAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !post.audioUrl) return;
    try {
      if (audio.paused) {
        await audio.play();
        setAudioPlaying(true);
      } else {
        audio.pause();
        setAudioPlaying(false);
      }
    } catch {
      toast.error("پخش صوت ممکن نشد");
    }
  }, [post.audioUrl]);

  const seekBy = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration || duration, audio.currentTime + delta));
    setCurrentTime(audio.currentTime);
  };

  const onSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const handleDownload = async () => {
    if (!post.audioUrl) {
      toast.error("فایل صوتی برای دانلود موجود نیست");
      return;
    }
    setDownloading(true);
    try {
      const response = await fetch(post.audioUrl);
      if (!response.ok) throw new Error("download failed");
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      const ext =
        blob.type.includes("mpeg") || blob.type.includes("mp3")
          ? "mp3"
          : blob.type.includes("mp4") || blob.type.includes("m4a")
            ? "m4a"
            : "audio";
      anchor.href = objectUrl;
      anchor.download = `${post.slug || `podcast-${post.id}`}.${ext}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      toast.success("دانلود شروع شد");
    } catch {
      window.open(post.audioUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    return window.location.href.split("?")[0];
  };

  const getShareMessage = () => {
    const pageUrl = getShareUrl();
    const appDownloadUrl = toAbsoluteUrl("/download");
    return buildPodcastShareMessage({
      title: post.title,
      excerpt: post.excerpt,
      pageUrl,
      appDownloadUrl,
      episodeNumber: post.episodeNumber,
      groupTitle: post.podcastGroup?.title ?? null,
    });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareMessage());
      toast.success("متن اشتراک کپی شد");
      setShareOpen(false);
    } catch {
      toast.error("کپی لینک ناموفق بود");
    }
  };

  const shareWhatsApp = () => {
    const message = getShareMessage();
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setShareOpen(false);
  };

  const shareTelegram = () => {
    const pageUrl = getShareUrl();
    const message = getShareMessage();
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setShareOpen(false);
  };

  return (
    <div
      dir="rtl"
      className={cn(
        "blog-podcast-shell fixed inset-0 z-[80] overflow-y-auto overscroll-y-contain",
        "bg-[#0d130f] text-gray-100 selection:bg-[#22c55e] selection:text-white",
      )}
    >
      <div
        className={cn(
          "relative mx-auto flex min-h-full w-full max-w-md flex-col justify-between overflow-x-hidden pb-10",
          "border-x border-[#273c2d]/30",
          "bg-gradient-to-b from-[#132218] via-[#0d130f] to-[#0b100d]",
        )}
      >
        {post.audioUrl ? (
          <audio
            key={post.audioUrl}
            ref={audioRef}
            src={post.audioUrl}
            preload="metadata"
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onLoadedMetadata={(event) => {
              const next = event.currentTarget.duration;
              if (Number.isFinite(next) && next > 0) setDuration(next);
            }}
            onPlay={() => setAudioPlaying(true)}
            onPause={() => setAudioPlaying(false)}
            onEnded={() => setAudioPlaying(false)}
          />
        ) : null}

        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#273c2d]/40 bg-[#0d130f]/80 px-5 pb-3 pt-4 backdrop-blur-[14px]">
          <button
            type="button"
            aria-label="بازگشت"
            onClick={goBack}
            className="flex size-10 items-center justify-center rounded-full border border-[#273c2d] bg-[#16221a] text-gray-300 transition active:scale-95 hover:bg-[#1e2e23]"
          >
            <svg className="size-5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M15.75 19.5L8.25 12l7.5-7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="flex min-w-0 flex-col items-center px-2 text-center">
            <span className="max-w-[11rem] truncate text-[11px] font-medium text-gray-300">
              {post.podcastGroup?.title || "پادکست"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={isSaved ? "حذف از نشان‌ها" : "نشان کردن"}
              disabled={savePending}
              onClick={toggleSave}
              className="flex size-10 items-center justify-center rounded-full border border-[#273c2d] bg-[#16221a] text-gray-300 transition active:scale-95 hover:bg-[#1e2e23] disabled:opacity-60"
            >
              <Bookmark
                className={cn("size-5", isSaved && "fill-[#4ade80] text-[#4ade80]")}
                strokeWidth={2}
              />
            </button>
            <button
              type="button"
              aria-label="اشتراک‌گذاری"
              onClick={() => setShareOpen(true)}
              className="flex size-10 items-center justify-center rounded-full border border-[#273c2d] bg-[#16221a] text-gray-300 transition active:scale-95 hover:bg-[#1e2e23]"
            >
              <Share2 className="size-5" strokeWidth={2} />
            </button>
          </div>
        </header>

        <main className="flex flex-1 flex-col justify-start px-5 pt-4">
          <section className="relative mb-5 flex justify-center">
            <div className="group relative size-64 overflow-hidden rounded-3xl border-2 border-[#22c55e]/30 shadow-2xl sm:size-72">
              <div
                aria-hidden
                className="-z-10 absolute -inset-4 rounded-full bg-[#22c55e]/20 blur-2xl transition group-hover:bg-[#22c55e]/30"
              />
              {post.coverImageUrl ? (
                <Image
                  src={post.coverImageUrl}
                  alt={post.title}
                  fill
                  priority
                  sizes="288px"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-gradient-to-br from-emerald-800 to-emerald-950 text-4xl font-bold">
                  {post.title.charAt(0) || "پ"}
                </div>
              )}

              {post.episodeNumber ? (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 backdrop-blur-md">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-semibold tracking-wider text-white">
                    قسمت {post.episodeNumber.toLocaleString("fa-IR")}
                  </span>
                </div>
              ) : null}

            </div>
          </section>

          {canPlayVideo && videoPlayback ? (
            <section className="mb-5 overflow-hidden rounded-3xl border-2 border-[#22c55e]/30 shadow-2xl shadow-[#22c55e]/10">
              <div className="relative aspect-video bg-black">
                <ListingVideoPlayer
                  video={{
                    publicId: videoPlayback.publicId,
                    title: post.title,
                    status: "ready",
                    hlsUrl: videoPlayback.hlsUrl,
                    mp4Url: videoPlayback.mp4Url,
                    playerUrl: videoPlayback.playerUrl,
                    thumbnailUrl: videoPlayback.thumbnailUrl,
                    durationSec: videoPlayback.durationSec,
                  }}
                  layout="fill"
                  objectFit="contain"
                  controls
                  autoPlay={false}
                  poster={videoPlayback.thumbnailUrl ?? post.coverImageUrl}
                  className="absolute inset-0"
                />
              </div>
            </section>
          ) : null}

          <section className="mb-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-[#22c55e]/20 bg-[#22c55e]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4ade80]">
                {categoryLabel}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-gray-400">
                <Clock className="size-3.5" />
                {formatDurationChip(
                  post.durationSeconds ?? (duration > 0 ? duration : null),
                  post.readingTimeMinutes,
                )}
              </span>
            </div>

            <h1 className="text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
              {post.title}
            </h1>

            {post.guestName || post.hostName ? (
              <div className="space-y-2 rounded-2xl border border-[#273c2d] bg-[#16221a]/70 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
                {post.guestName ? (
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#22c55e]/20 text-[#4ade80]">
                      <UserRound className="size-4" />
                    </span>
                    <div className="text-xs">
                      <p className="font-bold text-gray-200">مهمان برنامه: {post.guestName}</p>
                      {post.guestTitle ? (
                        <p className="mt-0.5 text-[11px] leading-5 text-gray-400">{post.guestTitle}</p>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {post.guestName && post.hostName ? (
                  <div className="h-px bg-[#273c2d]/50" />
                ) : null}

                {post.hostName ? (
                  <div className="flex items-center gap-2.5 text-xs text-gray-300">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-900/30 text-emerald-400">
                      <Mic2 className="size-4" />
                    </span>
                    <div>
                      <span className="text-[11px] text-gray-400">میزبان و گوینده:</span>
                      <span className="mr-1 font-medium text-gray-200">{post.hostName}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          {hasAudio ? (
            <section className="space-y-4">
              <div className="space-y-1.5" dir="ltr">
                <input
                  type="range"
                  min={0}
                  max={Math.max(duration, 1)}
                  step={0.1}
                  value={Math.min(currentTime, duration || 0)}
                  onChange={(event) => onSeek(Number(event.target.value))}
                  style={
                    {
                      "--seek-progress": `${duration > 0 ? (Math.min(currentTime, duration) / duration) * 100 : 0}%`,
                    } as CSSProperties
                  }
                  className="blog-podcast-seek h-1.5 w-full cursor-pointer appearance-none rounded-lg accent-[#22c55e]"
                  aria-label="پیشرفت پخش"
                />
                <div className="flex justify-between px-0.5 font-mono text-xs text-gray-400">
                  <span>{formatClock(currentTime)}</span>
                  <span>{formatClock(duration)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => setSpeedIndex((index) => (index + 1) % SPEEDS.length)}
                  className="rounded-lg border border-[#273c2d] bg-[#16221a] px-2.5 py-1.5 text-xs font-semibold text-gray-300 transition active:scale-95 hover:text-white"
                >
                  {speed.toLocaleString("en-US", { maximumFractionDigits: 2 })}x
                </button>

                <button
                  type="button"
                  aria-label="۱۵ ثانیه به عقب"
                  onClick={() => seekBy(-15)}
                  className="flex flex-col items-center rounded-full p-2.5 text-gray-300 transition active:scale-90 hover:bg-[#16221a] hover:text-white"
                >
                  <svg className="size-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path
                      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="mt-0.5 text-[9px] font-bold">۱۵-</span>
                </button>

                <button
                  type="button"
                  aria-label={audioPlaying ? "توقف" : "پخش"}
                  onClick={() => void toggleAudio()}
                  className={cn(
                    "blog-podcast-play-ring relative flex size-16 items-center justify-center rounded-full bg-gradient-to-tr from-[#16a34a] to-[#4ade80] text-white transition hover:scale-105 active:scale-95",
                    audioPlaying && "is-playing",
                  )}
                >
                  {audioPlaying ? (
                    <Pause className="size-7 fill-current" />
                  ) : (
                    <Play className="ms-0.5 size-8 fill-current" />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="۱۵ ثانیه به جلو"
                  onClick={() => seekBy(15)}
                  className="flex flex-col items-center rounded-full p-2.5 text-gray-300 transition active:scale-90 hover:bg-[#16221a] hover:text-white"
                >
                  <svg className="size-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path
                      d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-10.5 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M6 12l-3 3m3-3l3 3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="mt-0.5 text-[9px] font-bold">۱۵+</span>
                </button>

                <span className="size-9" aria-hidden />
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownload()}
                  className="group flex flex-col items-center justify-center rounded-xl border border-[#273c2d] bg-[#16221a]/60 p-2.5 transition active:scale-95 hover:bg-[#16221a] disabled:opacity-60"
                >
                  <Download className="mb-1 size-5 text-gray-300 group-hover:text-[#4ade80]" />
                  <span className="text-[11px] font-medium text-gray-300 group-hover:text-white">
                    {downloading ? "در حال دانلود…" : "دانلود آفلاین"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="group flex flex-col items-center justify-center rounded-xl border border-[#273c2d] bg-[#16221a]/60 p-2.5 transition active:scale-95 hover:bg-[#16221a]"
                >
                  <Share2 className="mb-1 size-5 text-gray-300 group-hover:text-[#4ade80]" />
                  <span className="text-[11px] font-medium text-gray-300 group-hover:text-white">
                    اشتراک‌گذاری
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!post.excerpt?.trim()}
                  onClick={() => {
                    document.getElementById("podcast-summary")?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }}
                  className="group flex flex-col items-center justify-center rounded-xl border border-[#273c2d] bg-[#16221a]/60 p-2.5 transition active:scale-95 hover:bg-[#16221a] disabled:opacity-40"
                >
                  <FileText className="mb-1 size-5 text-gray-300 group-hover:text-[#4ade80]" />
                  <span className="text-[11px] font-medium text-gray-300 group-hover:text-white">
                    خلاصه علمی
                  </span>
                </button>
              </div>
            </section>
          ) : null}

          {post.excerpt?.trim() ? (
            <section
              id="podcast-summary"
              className="mt-6 rounded-2xl border border-[#273c2d] bg-[#16221a]/50 p-4"
            >
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-gray-200">
                <span className="h-3.5 w-1.5 rounded-sm bg-[#22c55e]" />
                درباره این قسمت
              </h3>
              <p className="text-xs leading-6 text-gray-400">{post.excerpt.trim()}</p>
            </section>
          ) : null}

          {linkedEpisodes.length > 0 ? (
            <section className="mt-6 border-t border-[#273c2d]/60 pt-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-200">
                  <span className="h-3.5 w-1.5 rounded-sm bg-[#22c55e]" />
                  قسمت‌های دیگر این سری
                </h3>
                {post.podcastGroup?.slug ? (
                  <Link
                    href={blogPodcastGroupPath(post.podcastGroup.slug)}
                    className="text-xs font-medium text-[#4ade80] hover:text-[#86efac]"
                  >
                    مشاهده همه 
                  </Link>
                ) : podcastTagSlug ? (
                  <Link
                    href={blogTagPath(podcastTagSlug)}
                    className="text-xs font-medium text-[#4ade80] hover:text-[#86efac]"
                  >
                    مشاهده همه
                  </Link>
                ) : null}
              </div>

              <div className="space-y-2">
                {linkedEpisodes.map((item) => {
                  const isNext = nextEpisode?.id === item.id;
                  return (
                    <Link
                      key={item.id}
                      href={blogPostDetailPath(item.id)}
                      className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#273c2d] bg-[#16221a]/70 p-3 transition hover:bg-[#16221a]"
                    >
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-[#1e2e23]">
                        {item.coverImageUrl ? (
                          <Image
                            src={item.coverImageUrl}
                            alt={item.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-sm font-bold text-emerald-400">
                            {item.title.charAt(0) || "پ"}
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <Play className="size-4 fill-white text-white" />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="mb-0.5 text-[10px] font-medium text-[#4ade80]">
                          {isNext ? "قسمت بعدی" : "قسمت قبلی"}
                        </p>
                        <h4 className="truncate text-xs font-semibold text-gray-200">{item.title}</h4>
                        <p className="mt-0.5 truncate text-[10px] text-gray-400">
                          {episodeMetaLine(item)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}
        </main>
      </div>

      {shareOpen ? (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            aria-label="بستن"
            onClick={() => setShareOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#273c2d] bg-[#16221a] p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">اشتراک‌گذاری پادکست</p>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="rounded-full p-1.5 text-gray-400 hover:bg-[#1e2e23]"
                aria-label="بستن"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="grid gap-2">
              <button
                type="button"
                onClick={shareWhatsApp}
                className="rounded-xl bg-[#25D366]/15 px-4 py-3 text-sm font-semibold text-[#86efac]"
              >
                واتساپ
              </button>
              <button
                type="button"
                onClick={shareTelegram}
                className="rounded-xl bg-[#229ED9]/15 px-4 py-3 text-sm font-semibold text-sky-300"
              >
                تلگرام
              </button>
              <button
                type="button"
                onClick={() => void copyLink()}
                className="flex items-center justify-between rounded-xl bg-[#1e2e23] px-4 py-3 text-sm font-semibold text-gray-100"
              >
                کپی متن اشتراک
                <Copy className="size-4 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
