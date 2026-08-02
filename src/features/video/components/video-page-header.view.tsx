"use client";

import { ChevronRight } from "lucide-react";

import { useNavigateBack } from "@/hooks/use-navigate-back";

type VideoPageHeaderProps = {
  title?: string;
  backHref?: string;
};

export const VideoPageHeader = ({
  title = "ویدیوها",
  backHref,
}: VideoPageHeaderProps) => {
  const goBack = useNavigateBack(backHref ?? "/videos");

  return (
    <header className="border-b border-gray-800 bg-black/95 backdrop-blur-sm">
      <div className="mx-auto grid max-w-md grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
        <button
          type="button"
          onClick={goBack}
          className="flex size-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-800 hover:text-white"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </button>

        <h1 className="truncate text-center text-sm font-bold text-white">{title}</h1>

        <div aria-hidden />
      </div>
    </header>
  );
};
