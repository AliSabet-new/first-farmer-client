"use client";

import { useEffect, useRef, useState, type ComponentType, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { ChevronLeft, Megaphone, Package, Store, UserRound, Wrench } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

import { storyMediaUrl, type LandingStoryLink } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";

const KIND_ICONS: Record<LandingStoryLink["kind"], ComponentType<{ className?: string }>> = {
  SUPPLIER: Store,
  PROFILE: UserRound,
  SERVICE: Wrench,
  PRODUCT: Package,
  AD: Megaphone,
};

type StoryClipSheetProps = {
  caption?: string | null;
  links?: LandingStoryLink[];
  linkUrl?: string | null;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onNavigate?: () => void;
  /** Admin preview renders cards without navigation. */
  preview?: boolean;
  className?: string;
};

const CardShell = ({
  href,
  preview,
  onNavigate,
  className,
  children,
}: {
  href: string;
  preview?: boolean;
  onNavigate?: () => void;
  className?: string;
  children: ReactNode;
}) =>
  preview ? (
    <div className={className}>{children}</div>
  ) : (
    <Link href={href} onClick={onNavigate} className={className}>
      {children}
    </Link>
  );

const StoryLinkCard = ({
  link,
  compact,
  preview,
  onNavigate,
}: {
  link: LandingStoryLink;
  compact: boolean;
  preview?: boolean;
  onNavigate?: () => void;
}) => {
  const Icon = KIND_ICONS[link.kind] ?? Store;
  return (
    <CardShell
      href={link.href}
      preview={preview}
      onNavigate={onNavigate}
      className={cn(
        "group flex shrink-0 snap-start items-center gap-2.5 rounded-2xl bg-white/95 p-2 text-emerald-950 shadow-[0_8px_24px_rgba(0,0,0,0.28)] ring-1 ring-white/60 backdrop-blur-md transition active:scale-[0.98]",
        compact ? "w-[78%]" : "w-full",
      )}
    >
      <span className="relative shrink-0">
        {link.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={storyMediaUrl(link.imageUrl) ?? link.imageUrl} alt="" className="size-14 rounded-xl object-cover" />
        ) : (
          <span className="flex size-14 items-center justify-center rounded-xl bg-linear-to-br from-emerald-100 to-emerald-200 text-lg font-black text-emerald-800">
            {link.title.slice(0, 1)}
          </span>
        )}
        <span className="absolute -bottom-1 -left-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white">
          <Icon className="size-3" />
        </span>
      </span>
      <span className="min-w-0 flex-1 text-start">
        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
          {link.label}
        </span>
        <span className="mt-0.5 block truncate text-sm font-bold leading-6">{link.title}</span>
        {link.subtitle ? (
          <span className="block truncate text-xs leading-5 text-zinc-500">{link.subtitle}</span>
        ) : null}
      </span>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition group-hover:bg-emerald-700">
        <ChevronLeft className="size-4" />
      </span>
    </CardShell>
  );
};

export const StoryClipSheet = ({
  caption,
  links = [],
  linkUrl,
  expanded,
  onExpandedChange,
  onNavigate,
  preview,
  className,
}: StoryClipSheetProps) => {
  const text = caption?.trim() || null;
  const continueUrl = links.length === 0 ? linkUrl?.trim() || null : null;
  const captionRef = useRef<HTMLParagraphElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [activeCard, setActiveCard] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = captionRef.current;
    if (!node || expanded) return;
    const measure = () => setOverflowing(node.scrollHeight - node.clientHeight > 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text, expanded]);

  const currentCard = Math.min(activeCard, Math.max(0, links.length - 1));
  const drag = useRef<{ x: number; left: number } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || links.length < 2) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const rtl = getComputedStyle(row).direction === "rtl";
      row.scrollBy({ left: rtl ? -event.deltaY : event.deltaY });
    };
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => row.removeEventListener("wheel", onWheel);
  }, [links.length, text, continueUrl]);

  if (!text && links.length === 0 && !continueUrl) return null;

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || links.length < 2) return;
    const row = rowRef.current;
    if (!row) return;
    drag.current = { x: event.clientX, left: row.scrollLeft };
    try {
      row.setPointerCapture(event.pointerId);
    } catch {
      // The drag still follows the pointer when capture is unavailable.
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const row = rowRef.current;
    const state = drag.current;
    if (!row || !state) return;
    const delta = event.clientX - state.x;
    if (!dragged.current) {
      if (Math.abs(delta) < 10) return;
      dragged.current = true;
    }
    row.scrollLeft = state.left - delta;
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (rowRef.current?.hasPointerCapture(event.pointerId)) {
      rowRef.current.releasePointerCapture(event.pointerId);
    }
    if (dragged.current) {
      window.setTimeout(() => {
        dragged.current = false;
      }, 0);
    }
  };

  const onRowScroll = () => {
    const row = rowRef.current;
    if (!row || links.length < 2) return;
    const card = row.firstElementChild as HTMLElement | null;
    const width = (card?.offsetWidth ?? row.clientWidth) + 8;
    setActiveCard(Math.min(links.length - 1, Math.round(Math.abs(row.scrollLeft) / width)));
  };

  return (
    <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 z-30", className)}>
      <div
        className={cn(
          "absolute inset-0 bg-linear-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-300",
          expanded ? "opacity-100" : "opacity-80",
        )}
      />
      <div className="relative space-y-3 px-3 pt-16 pb-[max(0.9rem,env(safe-area-inset-bottom))]">
        {text ? (
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={() => (overflowing || expanded ? onExpandedChange(!expanded) : undefined)}
              className={cn("block w-full text-start", overflowing || expanded ? "cursor-pointer" : "cursor-default")}
              aria-expanded={expanded}
            >
              <p
                ref={captionRef}
                className={cn(
                  "whitespace-pre-line text-[13.5px] leading-6 font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]",
                  expanded ? "max-h-[40vh] overflow-y-auto overscroll-contain pe-1" : "line-clamp-2",
                )}
              >
                {text}
              </p>
              {overflowing || expanded ? (
                <span className="mt-1 inline-block text-xs font-bold text-white/75">
                  {expanded ? "بستن" : "ادامهٔ متن"}
                </span>
              ) : null}
            </button>
          </div>
        ) : null}

        {links.length > 0 ? (
          <div className="pointer-events-auto space-y-2">
            {links.length > 1 ? (
              <div className="flex items-center justify-end gap-1 px-0.5" aria-hidden>
                {links.map((link, index) => (
                  <span
                    key={`${link.kind}:${link.href}`}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      index === currentCard ? "w-4 bg-white" : "w-1.5 bg-white/45",
                    )}
                  />
                ))}
              </div>
            ) : null}
            <div
              ref={rowRef}
              onScroll={onRowScroll}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onClickCapture={(event) => {
                if (!dragged.current) return;
                event.preventDefault();
                event.stopPropagation();
                dragged.current = false;
              }}
              className={cn(
                "flex snap-x snap-proximity gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                links.length > 1 && "cursor-grab active:cursor-grabbing",
              )}
            >
              {links.map((link) => (
                <StoryLinkCard
                  key={`${link.kind}:${link.href}`}
                  link={link}
                  compact={links.length > 1}
                  preview={preview}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        ) : null}

        {continueUrl ? (
          <CardShell
            href={continueUrl}
            preview={preview}
            onNavigate={onNavigate}
            className="pointer-events-auto flex items-center justify-center gap-1 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-emerald-950 shadow-lg"
          >
            ادامه
            <ChevronLeft className="size-4" />
          </CardShell>
        ) : null}
      </div>
    </div>
  );
};
