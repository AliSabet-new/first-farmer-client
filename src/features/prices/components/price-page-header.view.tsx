"use client";

import { ChevronRight } from "lucide-react";

import { useNavigateBack } from "@/hooks/use-navigate-back";

type PricePageHeaderProps = {
  title?: string;
};

export const PricePageHeader = ({ title = "قیمت رسمی میدان" }: PricePageHeaderProps) => {
  const goBack = useNavigateBack("/");

  return (
    <header className="bg-white">
      <div className="mx-auto flex max-w-md items-center justify-between px-3 py-2">
        <button
          type="button"
          onClick={goBack}
          className="-mr-1 rounded-full p-1.5 transition hover:bg-gray-100 active:bg-gray-200"
          aria-label="بازگشت"
        >
          <ChevronRight size={20} className="text-gray-700" />
        </button>

        <h1 className="text-sm font-semibold text-gray-800">{title}</h1>
        <div className="w-8" />
      </div>
    </header>
  );
};
