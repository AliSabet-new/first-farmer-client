"use client";

import { useLandingShortcuts } from "@/features/home/components/landing-shortcut/hooks/use-landing-shortcuts";
import { useTodayProductCount } from "@/features/home/components/landing-stories/api/use-today-product-count";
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

  if (isLoading) {
    return (
      <div className={cn("w-full", !embedded && "mx-auto max-w-md py-1")}>
        <LandingStoriesShimmer />
      </div>
    );
  }

  if (storyItems.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="داستان‌ها"
      className={cn("w-full", !embedded && "mx-auto max-w-md py-1")}
    >
      <div className="flex w-full items-center gap-2 py-1 ps-1">
        <div className="flex shrink-0 items-start gap-1">
          {storyItems.map((item) => {
            const isProductStory =
              item.iconKey === "product" || item.href === "/products";

            return (
              <StoryItem
                key={item.id}
                item={item}
                todayProductCount={isProductStory ? todayProductCount : undefined}
              />
            );
          })}
        </div>
        <StorySpecialsLink />
      </div>
    </div>
  );
};
