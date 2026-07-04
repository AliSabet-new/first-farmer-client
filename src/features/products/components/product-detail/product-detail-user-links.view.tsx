"use client";

import Link from "next/link";
import { ChevronLeft, OctagonX, ShieldCheck } from "lucide-react";

type ProductDetailUserLinksProps = {
  onReport: () => void;
};

export const ProductDetailUserLinks = ({ onReport }: ProductDetailUserLinksProps) => {
  return (
    <section className="mt-6 border-t px-2 pt-2">
      <Link
        href="/setting/rules"
        className="flex items-center justify-between border-b py-3 text-gray-900 no-underline"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-emerald-600" size={22} />
          <span className="text-sm">افزایش امنیت و کاهش مخاطرات کاربران</span>
        </div>
        <ChevronLeft className="shrink-0 text-gray-500" size={22} />
      </Link>

      <button
        type="button"
        onClick={onReport}
        className="flex w-full items-center justify-between border-b py-3 text-right"
      >
        <div className="flex items-center gap-2">
          <OctagonX className="text-red-500" size={22} />
          <span className="text-sm text-gray-900">گزارش تخلف</span>
        </div>
        <ChevronLeft className="shrink-0 text-gray-500" size={22} />
      </button>
    </section>
  );
};
