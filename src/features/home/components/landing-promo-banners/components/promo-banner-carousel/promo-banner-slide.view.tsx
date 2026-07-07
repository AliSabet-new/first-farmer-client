import Image from "next/image";

import { Link } from "@/components/link";

import type { PromoBannerSlideProps } from "@/features/home/components/landing-promo-banners/components/promo-banner-carousel/types";

const renderLine = (line: string, highlightText: string | null) => {
  if (!highlightText || !line.includes(highlightText)) {
    return line;
  }

  const parts = line.split(highlightText);

  return parts.flatMap((part, index) => {
    if (index === 0) return [part];

    return [
      <span key={`${line}-${index}`} className="font-bold">
        {highlightText}
      </span>,
      part,
    ];
  });
};

const PromoBannerSlideContent = ({ item }: PromoBannerSlideProps) => {
  return (
    <>
      <Image
        src={item.imageUrl}
        alt={item.alt}
        fill
        unoptimized
        className="object-cover px-0.5"
      />

      <div
        className="absolute right-[25px] top-0 z-10 flex h-10 w-fit items-center justify-center rounded-b-lg bg-blue-700 px-2 text-center text-sm font-[iransans] text-white"
        style={{ pointerEvents: "none" }}
      >
        {item.badgeLabel}
      </div>

      <div
        className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center font-[iransans] text-sm leading-7 text-white"
        style={{ pointerEvents: "none" }}
      >
        {item.contentLines.map((line) => (
          <p key={`${item.id}-${line}`}>
            {renderLine(line, item.highlightText)}
          </p>
        ))}

        {item.ctaLabel && (
          <span className="mt-3 inline-flex rounded-xl border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
            {item.ctaLabel}
          </span>
        )}
      </div>
    </>
  );
};

export const PromoBannerSlide = ({ item }: PromoBannerSlideProps) => {
  if (item.href) {
    return (
      <Link
        href={item.href}
        className="relative block h-full w-full overflow-hidden"
      >
        <PromoBannerSlideContent item={item} />
      </Link>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <PromoBannerSlideContent item={item} />
    </div>
  );
};
