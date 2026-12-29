"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { LANDING_STORY_ITEMS } from "@/features/home/components/landing-shortcut/types";
import { LandingStoriesTextShimmer } from "@/features/home/components/landing-shimmers";
import {
  useLandingVideoStories,
  type LandingStoryListItem,
} from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";
import { LandingVideoStories } from "@/features/home/components/landing-stories/components/landing-video-stories.view";
import { StoryItem } from "@/features/home/components/landing-stories/components/story-item/story-item.view";
import { StorySpecialsLink } from "@/features/home/components/landing-stories/components/story-specials-link.view";
import { shouldDeferLandingSecondaryWork } from "@/lib/network-connection";
import { cn } from "@/lib/utils";

type LandingStoriesProps = {
  embedded?: boolean;
  /** Slim ring list from SSR bootstrap; full clips load on the client. */
  initialList?: LandingStoryListItem[];
};

export const LandingStories = ({
  embedded = false,
  initialList,
}: LandingStoriesProps) => {
  const storyItems = LANDING_STORY_ITEMS;
  const [loadFullStories, setLoadFullStories] = useState(false);
  const requestFullStories = useCallback(() => setLoadFullStories(true), []);

  useEffect(() => {
    if (loadFullStories) return;
    // On Save-Data / 2G, wait until the user opens a story.
    if (shouldDeferLandingSecondaryWork()) return;

    let idleId: number | undefined;
    const timeoutId = window.setTimeout(() => setLoadFullStories(true), 2500);
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(() => setLoadFullStories(true), {
        timeout: 3500,
      });
    }

    return () => {
      window.clearTimeout(timeoutId);
      if (idleId != null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [loadFullStories]);

  const videoStoriesQuery = useLandingVideoStories(initialList, {
    enabled: loadFullStories,
  });
  const videoStories = videoStoriesQuery.data ?? [];
  const rowRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; pointerId: number } | null>(
    null,
  );
  /** True only after a real horizontal drag — never block story link clicks for jitter. */
  const dragged = useRef(false);
  const hasVideoStories = videoStories.length > 0;
  const showShimmer =
    loadFullStories && videoStoriesQuery.isLoading && !hasVideoStories;
  const DRAG_THRESHOLD_PX = 12;

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const onWheel = (event: WheelEvent) => {
      if (row.scrollWidth <= row.clientWidth + 1) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const rtl = getComputedStyle(row).direction === "rtl";
      row.scrollBy({ left: rtl ? -event.deltaY : event.deltaY });
    };
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => row.removeEventListener("wheel", onWheel);
  }, [hasVideoStories, showShimmer]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const row = rowRef.current;
    dragged.current = false;
    if (!row || row.scrollWidth <= row.clientWidth + 1) return;
    // Do not capture yet — capturing on every mousedown breaks <a> navigation.
    drag.current = {
      x: event.clientX,
      left: row.scrollLeft,
      pointerId: event.pointerId,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const row = rowRef.current;
    const state = drag.current;
    if (!row || !state) return;
    const delta = event.clientX - state.x;
    if (Math.abs(delta) < DRAG_THRESHOLD_PX) return;
    if (!dragged.current) {
      dragged.current = true;
      try {
        row.setPointerCapture(state.pointerId);
      } catch {
        // Drag still works without capture.
      }
    }
    row.scrollLeft = state.left - delta;
  };

  const endPointerDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const row = rowRef.current;
    drag.current = null;
    if (row?.hasPointerCapture(event.pointerId)) {
      row.releasePointerCapture(event.pointerId);
    }
    // Clear after the click event so a real drag still suppresses navigation,
    // but the next tap/click is never stuck blocked.
    window.setTimeout(() => {
      dragged.current = false;
    }, 0);
  };

  return (
    <div
      aria-label="داستان‌ها"
      className={cn("w-full", !embedded && "mx-auto max-w-md py-1")}
    >
      <div
        ref={rowRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointerDrag}
        onPointerCancel={endPointerDrag}
        onClickCapture={(event) => {
          if (!dragged.current) return;
          event.preventDefault();
          event.stopPropagation();
          dragged.current = false;
        }}
        className="flex w-full cursor-grab items-start gap-2 overflow-x-auto overscroll-x-contain py-1 ps-1 pe-3 active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {storyItems.map((item) => (
          <StoryItem key={item.id} item={item} />
        ))}
        {showShimmer ? <LandingStoriesTextShimmer /> : null}
        {!showShimmer && hasVideoStories ? (
          <LandingVideoStories
            items={videoStories}
            onNeedFullStories={requestFullStories}
          />
        ) : null}
        {!hasVideoStories ? (
          <div className="flex shrink-0 self-center px-1.5">
            <StorySpecialsLink />
          </div>
        ) : null}
      </div>
    </div>
  );
};
