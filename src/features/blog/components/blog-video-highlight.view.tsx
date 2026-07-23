"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { Play } from "lucide-react";

type BlogVideoHighlightProps = {
  href: string;
  title: string;
  imageUrl: string | null;
  metaLabel: string;
};

export const BlogVideoHighlight = ({
  href,
  title,
  imageUrl,
  metaLabel,
}: BlogVideoHighlightProps) => {
  return (
    <Link
      href={href}
      className="group relative mt-1.5 block overflow-hidden rounded-lg shadow-sm"
    >
      <div className="relative aspect-[16/7] w-full overflow-hidden bg-gray-900">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 28rem) 100vw"
            unoptimized
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-sky-700 to-slate-900" />
        )}

        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-l from-black/75 via-black/40 to-black/15"
        />

        <span className="absolute right-3 top-3 z-10 rounded-md bg-sky-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
          ویدیو
        </span>

        <div
          className="absolute inset-0 z-10 flex items-center justify-between gap-3 px-4"
          dir="rtl"
        >
          <div className="min-w-0 flex-1 space-y-1 text-right">
            <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-white">
              {title}
            </h3>
            <p className="text-[11px] text-white/80">{metaLabel}</p>
          </div>

          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20 text-white ring-1 ring-white/40 backdrop-blur-sm transition group-hover:scale-105">
            <Play size={22} className="ms-0.5 fill-white" />
          </span>
        </div>
      </div>
    </Link>
  );
};
