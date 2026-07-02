import Image from "next/image";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";

import {
  getSearchFileUrl,
  getSearchResultImage,
} from "@/lib/search-utils/media";
import { formatSearchPrice } from "@/lib/search-utils";
import { cn } from "@/lib/utils";

import type { SearchResultItemProps } from "@/components/common/app-header/components/search-result-item/types";

export const SearchResultItem = ({ item, onNavigate }: SearchResultItemProps) => {
  const image = getSearchResultImage(item.files);
  const href = item.type === "ad" ? `/ads/${item.id}` : `/land/${item.id}`;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group flex cursor-pointer gap-4 rounded-lg border bg-card p-2",
        "transition-all duration-200 hover:border-primary/40 hover:shadow-sm",
      )}
    >
      <div className="relative size-16 shrink-0 overflow-hidden rounded-md">
        {image ? (
          <Image
            width={64}
            height={64}
            src={getSearchFileUrl(image)}
            alt={item.title}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-muted">
            <Search className="size-4 text-muted-foreground" />
          </div>
        )}

        {item.off_percentage && item.off_percentage > 0 && (
          <div className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold leading-none text-white">
            {item.off_percentage}%
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <h4 className="line-clamp-1 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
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

        <span className="text-left text-[11px] font-semibold text-primary">
          {formatSearchPrice(item.price)}
        </span>
      </div>
    </Link>
  );
};
