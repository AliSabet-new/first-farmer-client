"use client";

import Link from "next/link";
import { ChevronLeft, OctagonX, ShieldCheck } from "lucide-react";

type ReportEntityLinksProps = {
  onReport: () => void;
  /** Hide the safety tip row (useful on compact request pages). */
  showSafetyLink?: boolean;
};

export const ReportEntityLinks = ({
  onReport,
  showSafetyLink = true,
}: ReportEntityLinksProps) => {
  return (
    <section className="mt-2 border-t border-slate-100 px-1 pt-1">
      {showSafetyLink ? (
        <Link
          href="/rules"
          className="flex items-center justify-between border-b border-slate-100 py-3 text-gray-900 no-underline"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-emerald-600" size={22} />
            <span className="text-sm">افزایش امنیت و کاهش مخاطرات کاربران</span>
          </div>
          <ChevronLeft className="shrink-0 text-gray-500" size={22} />
        </Link>
      ) : null}

      <button
        type="button"
        onClick={onReport}
        className="flex w-full items-center justify-between border-b border-slate-100 py-3 text-right"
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
