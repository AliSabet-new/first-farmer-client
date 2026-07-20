import { Image } from "@/components/app-image";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";

import {
  getSearchFileUrl,
  getSearchResultImage,
  isValidSearchImageSrc,
} from "@/lib/search-utils/media";
import { formatSearchPrice } from "@/lib/search-utils";
import { cn } from "@/lib/utils";

import type { SearchResultItemProps } from "@/components/app-header/components/search-result-item/types";

export const SearchResultItem = ({
  item,
  onNavigate,
  imageSize = "md",
}: SearchResultItemProps) => {
  const image = getSearchResultImage(item.files);
  const imageSrc = image ? getSearchFileUrl(image) : "";
  const hasImage = isValidSearchImageSrc(imageSrc);
  const href = item.type === "ad" ? `/ads/${item.id}` : `/products/${item.id}`;
  const imageClass = imageSize === "lg" ? "size-20" : "size-16";
  const imagePx = imageSize === "lg" ? 80 : 64;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group flex cursor-pointer gap-4 rounded-xl border bg-card p-3",
        "transition-all duration-200 hover:border-emerald-400 hover:shadow-sm",
      )}
    >
      <div className={cn("relative shrink-0 overflow-hidden rounded-lg bg-muted", imageClass)}>
        {hasImage ? (
          <Image
            width={imagePx}
            height={imagePx}
            src={imageSrc}
            alt={item.title}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-muted">
            <Search className="size-4 text-muted-foreground" />
          </div>
        )}

        {item.off_percentage && item.off_percentage > 0 ? (
          <div className="absolute right-1 top-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {item.off_percentage}%
          </div>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <h4 className="line-clamp-1 text-sm font-semibold text-gray-900 transition-colors group-hover:text-emerald-600">
          {item.title}
        </h4>

        <div className="flex flex-wrap items-center justify-between text-[10px] font-medium text-muted-foreground">
          {item.province?.name && item.city?.name ? (
            <span className="flex max-w-[140px] items-center truncate text-[11px]">
              <MapPin size={10} />
              <span className="truncate">
                {item.province.name} - {item.city.name}
              </span>
            </span>
          ) : item.formatted_address ? (
            <span className="flex max-w-[140px] items-center truncate text-[11px]">
              <MapPin size={10} />
              <span className="truncate">{item.formatted_address}</span>
            </span>
          ) : null}
        </div>

        <span className="mt-1 text-left text-sm font-semibold text-emerald-600">
          {formatSearchPrice(item.price)}
        </span>
      </div>
    </Link>
  );
};
