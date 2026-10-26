"use client";

import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { useLandingShortcuts } from "@/features/home/components/landing-shortcut/hooks/use-landing-shortcuts";
import { useTodayProductCount } from "@/features/home/components/landing-stories/api/use-today-product-count";
import { useLandingVideoStories } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";
import { LandingVideoStories } from "@/features/home/components/landing-stories/components/landing-video-stories.view";
import { StoryItem } from "@/features/home/components/landing-stories/components/story-item/story-item.view";
import { StorySpecialsLink } from "@/features/home/components/landing-stories/components/story-specials-link.view";
import { LandingStoriesShimmer } from "@/features/home/components/landing-shimmers";
import { cn } from "@/lib/utils";

type LandingStoriesProps = {
  embedded?: boolean;
};

export const LandingStories = ({ embedded = false }: LandingStoriesProps) => {
  const { storyItems, isLoading } = useLandingShortcuts();
  const { data: todayProductCount = 0 } = useTodayProductCount();
  const videoStoriesQuery = useLandingVideoStories();
  const videoStories = videoStoriesQuery.data ?? [];
  const rowRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const dragged = useRef(false);
  const hasVideoStories = videoStories.length > 0;

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !hasVideoStories) return;
    const onWheel = (event: WheelEvent) => {
      if (row.scrollWidth <= row.clientWidth + 1) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const rtl = getComputedStyle(row).direction === "rtl";
      row.scrollBy({ left: rtl ? -event.deltaY : event.deltaY });
    };
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => row.removeEventListener("wheel", onWheel);
  }, [hasVideoStories]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const row = rowRef.current;
    if (!row || row.scrollWidth <= row.clientWidth + 1) return;
    dragged.current = false;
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
    if (Math.abs(delta) > 4) dragged.current = true;
    row.scrollLeft = state.left - delta;
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (rowRef.current?.hasPointerCapture(event.pointerId)) {
      rowRef.current.releasePointerCapture(event.pointerId);
    }
  };

  if (isLoading) {
    return (
      <div className={cn("w-full", !embedded && "mx-auto max-w-md py-1")}>
        <LandingStoriesShimmer />
      </div>
    );
  }

  if (
    storyItems.length === 0 &&
    videoStories.length === 0 &&
    !videoStoriesQuery.isLoading
  ) {
    return null;
  }

  return (
    <div
      aria-label="داستان‌ها"
      className={cn("w-full", !embedded && "mx-auto max-w-md py-1")}
    >
      <div
        ref={rowRef}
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
          "flex w-full items-start gap-2 py-1 ps-1 pe-3",
          hasVideoStories &&
            "cursor-grab overflow-x-auto overscroll-x-contain active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        <div className="flex shrink-0 items-start gap-2">
          {storyItems.map((item) => {
            const isProductStory =
              item.iconKey === "product" || item.href === "/products";

            return (
              <StoryItem
                key={item.id}
                item={item}
                todayProductCount={
                  isProductStory ? todayProductCount : undefined
                }
              />
            );
          })}
        </div>
        {videoStoriesQuery.isLoading ? (
          <span className="mt-3.5 size-16 shrink-0 animate-pulse rounded-full bg-muted" />
        ) : videoStories.length > 0 ? (
          <LandingVideoStories items={videoStories} />
        ) : (
          <div className="flex flex-1 items-center justify-center self-stretch px-2">
            <StorySpecialsLink />
          </div>
        )}
      </div>
    </div>
  );
};
