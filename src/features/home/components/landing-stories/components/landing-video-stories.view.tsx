"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { Play, Volume2, VolumeX, X } from "lucide-react";

import { Image } from "@/components/app-image";
import { Z_INDEX } from "@/constants";
import { LandingPulse } from "@/features/home/components/landing-shimmers";
import { StoryClipSheet } from "@/features/home/components/landing-stories/components/story-clip-sheet.view";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { cn } from "@/lib/utils";

import {
  storyHasPlayableClips,
  storyMediaUrl,
  type LandingStoryClip,
  type LandingVideoStory,
} from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";

/** Same-origin uploads can go through next/image; Arvan CDN thumbs stay direct. */
const canOptimizeCover = (src: string) => {
  if (src.startsWith("/")) return true;
  try {
    return new URL(src).pathname.startsWith("/public/");
  } catch {
    return false;
  }
};

const SEEN_KEY = "landing-video-stories-seen";
const IMAGE_STORY_SECONDS = 7;
const STORY_HISTORY_KEY = "landingStoryViewer";

const historyStateRecord = () => {
  const state = window.history.state;
  return state && typeof state === "object" ? { ...state } : {};
};

const isStoryHistoryEntry = () =>
  Boolean(historyStateRecord()[STORY_HISTORY_KEY]);

const readSeen = () => {
  if (typeof window === "undefined") return new Set<string>();
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const ids = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []);
  } catch {
    return new Set<string>();
  }
};

const posterUrl = (value?: string | null) => storyMediaUrl(value);

const clipPoster = (clip?: LandingStoryClip | null) => {
  if (!clip) return null;
  if (clip.kind === "image") return posterUrl(clip.imageUrl);
  return posterUrl(clip.thumbnailUrl);
};

type LandingVideoStoriesProps = {
  items: LandingVideoStory[];
  /** Ask parent to enable `/landing/stories` when a cover is opened without clips. */
  onNeedFullStories?: () => void;
};

const StoryCover = ({
  src,
  title,
  eager = false,
}: {
  src: string | null;
  title: string;
  eager?: boolean;
}) => {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const loaded = src != null && loadedSrc === src;
  const failed = src != null && failedSrc === src;

  return (
    <span className="relative block size-full overflow-hidden rounded-full">
      {loaded || failed ? null : <LandingPulse rounded="full" className="absolute inset-0" />}
      {src && !failed ? (
        canOptimizeCover(src) ? (
          <Image
            src={src}
            alt=""
            fill
            sizes="72px"
            quality={55}
            priority={eager}
            className={cn("object-cover", loaded ? "opacity-100" : "opacity-0")}
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
          />
        ) : (
          // Arvan posters sit on an external CDN — avoid an extra optimizer hop.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            decoding="async"
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "low"}
            ref={(node) => {
              if (node?.complete && node.naturalWidth > 0) setLoadedSrc(src);
            }}
            className={cn("size-full object-cover", loaded ? "opacity-100" : "opacity-0")}
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
          />
        )
      ) : null}
      {failed ? (
        <span className="flex size-full items-center justify-center bg-linear-to-br from-emerald-700 to-emerald-950 text-base font-bold text-white">
          {title.slice(0, 1)}
        </span>
      ) : null}
    </span>
  );
};

export const LandingVideoStories = ({
  items,
  onNeedFullStories,
}: LandingVideoStoriesProps) => {
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [clipIndex, setClipIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [holding, setHolding] = useState(false);
  const [openCaptionKey, setOpenCaptionKey] = useState<string | null>(null);
  const [pendingOpenId, setPendingOpenId] = useState<string | null>(null);
  const stepping = useRef(false);
  const paused = useRef(false);
  const holdStarted = useRef(0);
  const storyHistoryPushed = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSeen(readSeen());
  }, []);

  const markSeen = useCallback((id: string) => {
    setSeen((current) => {
      if (current.has(id)) return current;
      const next = new Set(current);
      next.add(id);
      window.localStorage.setItem(SEEN_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const closeViewer = useCallback(() => {
    paused.current = false;
    setHolding(false);
    setOpenIndex(null);
    setClipIndex(0);
    setProgress(0);
  }, []);

  const close = useCallback(() => {
    closeViewer();
    if (!storyHistoryPushed.current) return;
    storyHistoryPushed.current = false;
    if (isStoryHistoryEntry()) window.history.back();
  }, [closeViewer]);

  const closeForNavigation = useCallback(() => {
    closeViewer();
    if (!storyHistoryPushed.current) return;
    storyHistoryPushed.current = false;
    if (!isStoryHistoryEntry()) return;
    const nextState = historyStateRecord();
    delete nextState[STORY_HISTORY_KEY];
    window.history.replaceState(nextState, "");
  }, [closeViewer]);

  const holdDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that cannot be captured still pauses playback below.
    }
    paused.current = true;
    holdStarted.current = Date.now();
    setHolding(true);
    event.currentTarget.parentElement?.querySelector("video")?.pause();
  };

  const holdUp = () => {
    paused.current = captionOpen;
    setHolding(false);
  };

  const openStory = useCallback(
    (index: number) => {
      const item = items[index];
      if (!item) return;
      if (!storyHasPlayableClips(item)) {
        setPendingOpenId(item.id);
        onNeedFullStories?.();
        return;
      }
      setPendingOpenId(null);
      markSeen(item.id);
      setClipIndex(0);
      setProgress(0);
      setOpenIndex(index);
    },
    [items, markSeen, onNeedFullStories],
  );

  useEffect(() => {
    if (!pendingOpenId) return;
    const index = items.findIndex((item) => item.id === pendingOpenId);
    if (index < 0) return;
    if (!storyHasPlayableClips(items[index]!)) return;
    openStory(index);
  }, [items, openStory, pendingOpenId]);

  const step = useCallback(
    (direction: 1 | -1) => {
      if (stepping.current || openIndex == null) return;
      stepping.current = true;
      window.setTimeout(() => {
        stepping.current = false;
      }, 350);

      const clips = items[openIndex]?.clips ?? [];
      const nextClip = clipIndex + direction;
      if (nextClip >= 0 && nextClip < clips.length) {
        setClipIndex(nextClip);
        setProgress(0);
        return;
      }

      const nextStory = openIndex + direction;
      if (nextStory < 0) return;
      if (nextStory >= items.length) {
        close();
        return;
      }

      const item = items[nextStory];
      if (!item?.clips.length) {
        close();
        return;
      }
      markSeen(item.id);
      setOpenIndex(nextStory);
      setClipIndex(direction > 0 ? 0 : item.clips.length - 1);
      setProgress(0);
    },
    [clipIndex, close, items, markSeen, openIndex],
  );

  const storyOpen = openIndex != null;

  useEffect(() => {
    if (!storyOpen) return;

    if (isStoryHistoryEntry()) {
      storyHistoryPushed.current = true;
    } else {
      window.history.pushState(
        { ...historyStateRecord(), [STORY_HISTORY_KEY]: true },
        "",
      );
      storyHistoryPushed.current = true;
    }

    const onPopState = () => {
      if (!storyHistoryPushed.current) return;
      storyHistoryPushed.current = false;
      closeViewer();
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [closeViewer, storyOpen]);

  const active = openIndex != null ? items[openIndex] : null;
  const clip = active?.clips[clipIndex] ?? active?.clips[0] ?? null;
  const clipKey = clip?.kind === "image" ? `image:${clipIndex}:${clip.imageUrl}` : (clip?.publicId ?? "");
  const durationMs =
    clip?.kind === "image"
      ? Math.max(IMAGE_STORY_SECONDS, clip.durationSec || IMAGE_STORY_SECONDS) * 1000
      : Math.max(4, clip?.durationSec ?? 12) * 1000;

  const captionOpen = openCaptionKey === `${openIndex}:${clipKey}`;
  const setCaptionOpen = (open: boolean) => setOpenCaptionKey(open ? `${openIndex}:${clipKey}` : null);

  useEffect(() => {
    paused.current = holding || captionOpen;
  }, [holding, captionOpen]);

  useEffect(() => {
    if (!active) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") step(1);
      if (event.key === "ArrowRight") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [active, close, step]);

  useEffect(() => {
    if (!active) return;
    const started = performance.now();
    let frame = 0;
    let elapsed = 0;
    let last = started;
    const tick = (now: number) => {
      if (!paused.current) elapsed += now - last;
      last = now;
      const next = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(next);
      if (next >= 100) {
        step(1);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active, clipKey, durationMs, openIndex, step]);

  return (
    <>
      {items.map((item, index) => {
        const thumb = clipPoster(item.clips[0]) ?? storyMediaUrl(item.coverUrl);
        const watched = seen.has(item.id);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => openStory(index)}
            className="group flex w-18 shrink-0 flex-col items-center gap-1.5"
          >
            <span className="relative pt-3.5">
              <span
                className={cn(
                  "block size-18 rounded-full p-[3px] transition duration-200 group-active:scale-[0.97]",
                  watched
                    ? "bg-zinc-300"
                    : "bg-[conic-gradient(from_200deg,#6ee7b7,#10b981_38%,#fbbf24_68%,#34d399)]",
                )}
              >
                <StoryCover src={thumb} title={item.title} eager={index < 3} />
              </span>
              <span className="pointer-events-none absolute top-2.5 -right-6 z-10 flex w-8 -translate-x-1/2 justify-center">
                <span className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-white text-emerald-600 shadow-[0_1px_4px_rgba(16,185,129,0.35)]">
                  <Play className="ms-px size-3 fill-emerald-600" aria-hidden />
                </span>
              </span>
            </span>
            <span className="line-clamp-1 w-full text-center text-[11px] font-bold leading-tight text-foreground">
              {item.title}
            </span>
          </button>
        );
      })}

      {mounted && active && clip && openIndex != null
        ? createPortal(
            <div
              className="fixed inset-0 bg-black text-white"
              style={{ zIndex: Z_INDEX.storyViewer }}
              dir="rtl"
              role="dialog"
              aria-modal="true"
              aria-label={active.title}
            >
              <div className="relative mx-auto h-full w-full max-w-md">
                {clip.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={clipKey}
                    src={posterUrl(clip.imageUrl) ?? clip.imageUrl}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : (
                  <ListingVideoPlayer
                    key={clip.publicId}
                    video={clip}
                    layout="fill"
                    objectFit="cover"
                    autoPlay
                    paused={holding || captionOpen}
                    muted={muted}
                    controls={false}
                    playsInline
                    onEnded={() => step(1)}
                  />
                )}

                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-36 bg-linear-to-b from-black/75 to-transparent" />

                <div className="absolute inset-x-0 top-0 z-30 flex gap-1 px-3 pt-[max(0.65rem,env(safe-area-inset-top))]">
                  {active.clips.map((segment, index) => (
                    <span
                      key={segment.kind === "video" ? segment.publicId : `image-${index}`}
                      className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35"
                    >
                      <span
                        className="block h-full rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)]"
                        style={{
                          width:
                            index < clipIndex ? "100%" : index === clipIndex ? `${progress}%` : "0%",
                        }}
                      />
                    </span>
                  ))}
                </div>

                <div className="absolute inset-x-0 top-4 z-30 flex items-center justify-between gap-3 px-3 pt-[max(0.85rem,env(safe-area-inset-top))]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="relative block size-9 shrink-0 overflow-hidden rounded-full ring-2 ring-white/80">
                      {clipPoster(clip) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={clipPoster(clip) ?? ""}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center bg-emerald-800 text-xs font-bold">
                          {active.title.slice(0, 1)}
                        </span>
                      )}
                    </span>
                    <p className="truncate text-sm font-bold drop-shadow">{active.title}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {clip.kind === "video" ? (
                      <button
                        type="button"
                        onClick={() => setMuted((value) => !value)}
                        className="flex size-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm"
                        aria-label={muted ? "روشن کردن صدا" : "قطع صدا"}
                      >
                        {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={close}
                      className="flex size-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm"
                      aria-label="بستن"
                    >
                      <X className="size-5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="استوری قبلی"
                  className="absolute top-24 right-0 bottom-0 z-20 w-1/3 touch-none select-none"
                  onPointerDown={holdDown}
                  onPointerUp={holdUp}
                  onPointerCancel={holdUp}
                  onContextMenu={(event) => event.preventDefault()}
                  onClick={() => {
                    if (Date.now() - holdStarted.current > 220) return;
                    step(-1);
                  }}
                />
                <button
                  type="button"
                  aria-label="استوری بعدی"
                  className="absolute top-24 left-0 bottom-0 z-20 w-2/3 touch-none select-none"
                  onPointerDown={holdDown}
                  onPointerUp={holdUp}
                  onPointerCancel={holdUp}
                  onContextMenu={(event) => event.preventDefault()}
                  onClick={() => {
                    if (Date.now() - holdStarted.current > 220) return;
                    step(1);
                  }}
                />
                <StoryClipSheet
                  key={`sheet:${clipKey}`}
                  caption={clip.caption}
                  links={clip.links}
                  linkUrl={active.linkUrl}
                  expanded={captionOpen}
                  onExpandedChange={setCaptionOpen}
                  onNavigate={closeForNavigation}
                />

              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
};
