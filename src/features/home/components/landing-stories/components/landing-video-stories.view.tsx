"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Volume2, VolumeX, X } from "lucide-react";

import { Z_INDEX } from "@/constants";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { cn } from "@/lib/utils";

import type { LandingVideoStory } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";

const SEEN_KEY = "landing-video-stories-seen";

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

const posterUrl = (value?: string | null) => {
  if (!value?.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return trimmed;
};

type LandingVideoStoriesProps = {
  items: LandingVideoStory[];
};

export const LandingVideoStories = ({ items }: LandingVideoStoriesProps) => {
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [clipIndex, setClipIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [mounted, setMounted] = useState(false);
  const stepping = useRef(false);
  const paused = useRef(false);
  const holdStarted = useRef(0);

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

  const close = useCallback(() => {
    setOpenIndex(null);
    setClipIndex(0);
    setProgress(0);
  }, []);

  const openStory = (index: number) => {
    const item = items[index];
    if (!item?.videos.length) return;
    markSeen(item.id);
    setClipIndex(0);
    setProgress(0);
    setOpenIndex(index);
  };

  const step = useCallback(
    (direction: 1 | -1) => {
      if (stepping.current || openIndex == null) return;
      stepping.current = true;
      window.setTimeout(() => {
        stepping.current = false;
      }, 350);

      const clips = items[openIndex]?.videos ?? [];
      const nextClip = clipIndex + direction;
      if (nextClip >= 0 && nextClip < clips.length) {
        setClipIndex(nextClip);
        setProgress(0);
        return;
      }

      const nextStory = openIndex + direction;
      if (nextStory < 0) return;
      if (nextStory >= items.length) {
        setOpenIndex(null);
        setClipIndex(0);
        setProgress(0);
        return;
      }

      const item = items[nextStory];
      if (!item?.videos.length) {
        setOpenIndex(null);
        return;
      }
      markSeen(item.id);
      setOpenIndex(nextStory);
      setClipIndex(direction > 0 ? 0 : item.videos.length - 1);
      setProgress(0);
    },
    [clipIndex, items, markSeen, openIndex],
  );

  const active = openIndex != null ? items[openIndex] : null;
  const clip = active?.videos[clipIndex] ?? active?.videos[0] ?? null;
  const durationMs = Math.max(4, clip?.durationSec ?? 12) * 1000;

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
  }, [active, clip?.publicId, durationMs, openIndex, step]);

  return (
    <>
      <div className="flex min-w-0 flex-1 items-start gap-2 overflow-x-auto ps-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item, index) => {
          const thumb = posterUrl(item.videos[0]?.thumbnailUrl);
          const watched = seen.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => openStory(index)}
              className="group flex w-[4.75rem] shrink-0 flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  "rounded-full p-[3px] transition duration-200 group-active:scale-95",
                  watched
                    ? "bg-zinc-300"
                    : "bg-[conic-gradient(from_200deg,#6ee7b7,#10b981_38%,#fbbf24_68%,#34d399)] shadow-[0_6px_16px_rgba(16,185,129,0.28)]",
                )}
              >
                <span className="block rounded-full bg-background p-[2px]">
                  <span className="block size-16 overflow-hidden rounded-full bg-emerald-950">
                    {thumb ? (
                      // Arvan posters sit on an external CDN.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center bg-linear-to-br from-emerald-700 to-emerald-950 text-base font-bold text-white">
                        {item.title.slice(0, 1)}
                      </span>
                    )}
                  </span>
                </span>
              </span>
              <span className="line-clamp-1 w-full text-center text-[11px] font-bold leading-tight text-foreground">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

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
                <ListingVideoPlayer
                  key={clip.publicId}
                  video={clip}
                  layout="fill"
                  objectFit="cover"
                  autoPlay
                  muted={muted}
                  controls={false}
                  playsInline
                  onEnded={() => step(1)}
                />

                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-36 bg-linear-to-b from-black/75 to-transparent" />

                <div className="absolute inset-x-0 top-0 z-30 flex gap-1 px-3 pt-[max(0.65rem,env(safe-area-inset-top))]">
                  {active.videos.map((video, index) => (
                    <span key={video.publicId} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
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
                      {posterUrl(clip.thumbnailUrl) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={posterUrl(clip.thumbnailUrl) ?? ""}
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
                    <button
                      type="button"
                      onClick={() => setMuted((value) => !value)}
                      className="flex size-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm"
                      aria-label={muted ? "روشن کردن صدا" : "قطع صدا"}
                    >
                      {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                    </button>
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
                  className="absolute top-24 right-0 bottom-0 z-20 w-1/3"
                  onPointerDown={() => {
                    paused.current = true;
                    holdStarted.current = Date.now();
                  }}
                  onPointerUp={() => {
                    paused.current = false;
                  }}
                  onPointerLeave={() => {
                    paused.current = false;
                  }}
                  onClick={() => {
                    if (Date.now() - holdStarted.current > 220) return;
                    step(-1);
                  }}
                />
                <button
                  type="button"
                  aria-label="استوری بعدی"
                  className="absolute top-24 bottom-0 left-0 z-20 w-2/3"
                  onPointerDown={() => {
                    paused.current = true;
                    holdStarted.current = Date.now();
                  }}
                  onPointerUp={() => {
                    paused.current = false;
                  }}
                  onPointerLeave={() => {
                    paused.current = false;
                  }}
                  onClick={() => {
                    if (Date.now() - holdStarted.current > 220) return;
                    step(1);
                  }}
                />

              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
};
