"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

type PricePageHeaderProps = {
  title?: string;
};

export const PricePageHeader = ({ title = "قیمت رسمی میدان" }: PricePageHeaderProps) => {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="-mr-2 rounded-full p-2 transition hover:bg-gray-100 active:bg-gray-200"
          aria-label="بازگشت"
        >
          <ChevronRight size={24} className="text-gray-700" />
        </button>

        <h1 className="text-base font-semibold text-gray-800">{title}</h1>
        <div className="w-10" />
      </div>
    </header>
  );
};
