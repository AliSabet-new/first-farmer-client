"use client";

import { useLandingShortcuts } from "@/features/home/components/landing-shortcut/hooks/use-landing-shortcuts";
import { StoryItem } from "@/features/home/components/landing-stories/components/story-item/story-item.view";
import { LandingStoriesShimmer } from "@/features/home/components/landing-shimmers";
import { cn } from "@/lib/utils";

type LandingStoriesProps = {
  embedded?: boolean;
};

export const LandingStories = ({ embedded = false }: LandingStoriesProps) => {
  const { storyItems, isLoading } = useLandingShortcuts();

  if (isLoading) {
    return (
      <div className={cn("w-full", !embedded && "mx-auto max-w-md px-2 py-1")}>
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
      className={cn("w-full", !embedded && "mx-auto max-w-md px-2 py-1")}
    >
      <div className="flex w-full items-start justify-evenly gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {storyItems.map((item) => (
          <StoryItem key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};
