"use client";

import { ChevronRight, Share2 } from "lucide-react";

import { useNavigateBack } from "@/hooks/use-navigate-back";

type EventPageHeaderProps = {
  title: string;
  onShare?: () => void;
};

export const EventPageHeader = ({ title, onShare }: EventPageHeaderProps) => {
  const goBack = useNavigateBack("/");

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={goBack}
          className="-mr-2 rounded-full p-2 transition hover:bg-gray-100 active:bg-gray-200"
          aria-label="بازگشت"
        >
          <ChevronRight size={24} className="text-gray-700" />
        </button>

        <h1 className="text-base font-semibold text-gray-800">{title}</h1>

        {onShare ? (
          <button
            type="button"
            onClick={onShare}
            className="rounded-full border border-gray-200 p-2 transition hover:bg-gray-50"
            aria-label="اشتراک‌گذاری"
          >
            <Share2 size={16} />
          </button>
        ) : (
          <div className="w-10" />
        )}
      </div>
    </header>
  );
};
