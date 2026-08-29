"use client";

import { ChevronDown, LayoutGrid } from "lucide-react";

type BlogMagazineHeaderProps = {
  onAllTopics?: () => void;
};

export const BlogMagazineHeader = ({ onAllTopics }: BlogMagazineHeaderProps) => {
  return (
    <section className="flex items-center justify-between gap-3 px-4 pb-2 pt-4">
      <div>
        <h1 className="text-base font-bold text-gray-900">مجله اول کشاورز</h1>
        <p className="mt-0.5 text-[11px] text-gray-500">
          دانش و تجربه برای کشاورزی بهتر
        </p>
      </div>

      <button
        type="button"
        onClick={onAllTopics}
        className="flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[10px] text-gray-600 transition-colors hover:bg-gray-50"
      >
        <LayoutGrid className="size-3.5" />
        همه موضوعات
        <ChevronDown className="size-3.5" />
      </button>
    </section>
  );
};
