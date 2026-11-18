"use client";

import Link from "next/link";
import { Clock3, Loader2, Package, Search, UserRound, X } from "lucide-react";

import { Image } from "@/components/app-image";
import { highlightQuery } from "@/features/marketplace/utils/highlight-query";
import { cn } from "@/lib/utils";

export type FeedSuggestListingRow = {
  id: string | number;
  href: string;
  title: string;
  subtitle?: string | null;
  priceLabel?: string | null;
  imageUrl?: string | null;
};

export type FeedSuggestEntityRow = {
  id: string | number;
  href: string;
  title: string;
  subtitle?: string | null;
  meta?: string | null;
  imageUrl?: string | null;
};

type FeedSearchSuggestPanelProps = {
  query: string;
  open: boolean;
  loading?: boolean;
  recent: string[];
  listingsLabel: string;
  entitiesLabel: string;
  seeAllLabel: string;
  listings: FeedSuggestListingRow[];
  entities: FeedSuggestEntityRow[];
  onCommitQuery: (term: string) => void;
  onRemoveRecent?: (term: string) => void;
  onClearRecent?: () => void;
  className?: string;
};

export const FeedSearchSuggestPanel = ({
  query,
  open,
  loading = false,
  recent,
  listingsLabel,
  entitiesLabel,
  seeAllLabel,
  listings,
  entities,
  onCommitQuery,
  onRemoveRecent,
  onClearRecent,
  className,
}: FeedSearchSuggestPanelProps) => {
  if (!open) return null;

  const trimmed = query.trim();
  const showRecent = trimmed.length === 0;
  const showLive = trimmed.length >= 2;
  const emptyLive =
    showLive && !loading && listings.length === 0 && entities.length === 0;

  return (
    <div
      className={cn(
        "absolute inset-x-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-[#e5eae6] bg-white shadow-[0_12px_40px_rgba(15,40,20,0.12)]",
        className,
      )}
      role="listbox"
      aria-label="پیشنهادهای جستجو"
    >
      {showRecent ? (
        <div className="px-3 py-3">
          {recent.length === 0 ? (
            <p className="px-1 py-2 text-[12px] text-[#6e7a6f]">
              نام تأمین‌کننده یا محصول را بنویسید.
            </p>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-[11px] font-bold text-[#6e7a6f]">
                  جستجوهای اخیر
                </p>
                {onClearRecent ? (
                  <button
                    type="button"
                    onClick={onClearRecent}
                    className="text-[10px] font-semibold text-[#6e7a6f] hover:text-primary"
                  >
                    پاک کردن
                  </button>
                ) : null}
              </div>
              <ul className="space-y-0.5">
                {recent.map((term) => (
                  <li key={term} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onCommitQuery(term)}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2 py-2 text-right text-[13px] font-medium text-[#1a1c1a] transition hover:bg-[#f7f8f6]"
                    >
                      <Clock3 className="size-3.5 shrink-0 text-[#8a928a]" />
                      <span className="truncate">{term}</span>
                    </button>
                    {onRemoveRecent ? (
                      <button
                        type="button"
                        onClick={() => onRemoveRecent(term)}
                        className="flex size-8 items-center justify-center rounded-full text-[#8a928a] hover:bg-[#f4f4f0] hover:text-[#1a1c1a]"
                        aria-label="حذف"
                      >
                        <X className="size-3.5" />
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}

      {showLive ? (
        <div className="max-h-[min(60vh,420px)] overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-8 text-[12px] text-[#6e7a6f]">
              <Loader2 className="size-4 animate-spin" />
              در حال جستجو…
            </div>
          ) : null}

          {!loading && listings.length > 0 ? (
            <section className="border-b border-[#e5eae6] px-2 py-2">
              <p className="px-2 pb-1.5 text-[11px] font-bold text-[#6e7a6f]">
                {listingsLabel}
              </p>
              <ul className="space-y-0.5">
                {listings.map((item) => (
                  <li key={`listing-${item.id}`}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-[#f7f8f6] active:scale-[0.99]"
                    >
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt=""
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-[#bdcabc]">
                            <Package className="size-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 text-right">
                        <p className="truncate text-[13px] font-semibold text-[#1a1c1a]">
                          {highlightQuery(item.title, trimmed)}
                        </p>
                        {item.subtitle ? (
                          <p className="truncate text-[11px] text-[#6e7a6f]">
                            {item.subtitle}
                          </p>
                        ) : null}
                      </div>
                      {item.priceLabel ? (
                        <span className="shrink-0 text-[11px] font-bold tabular-nums text-primary">
                          {item.priceLabel}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {!loading && entities.length > 0 ? (
            <section className="border-b border-[#e5eae6] px-2 py-2">
              <p className="px-2 pb-1.5 text-[11px] font-bold text-[#6e7a6f]">
                {entitiesLabel}
              </p>
              <ul className="space-y-0.5">
                {entities.map((item) => (
                  <li key={`entity-${item.id}`}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-[#f7f8f6] active:scale-[0.99]"
                    >
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt=""
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-primary/10 text-primary">
                            <UserRound className="size-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 text-right">
                        <p className="truncate text-[13px] font-semibold text-[#1a1c1a]">
                          {highlightQuery(item.title, trimmed)}
                        </p>
                        <p className="truncate text-[11px] text-[#6e7a6f]">
                          {[item.subtitle, item.meta].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {emptyLive ? (
            <p className="px-4 py-6 text-center text-[12px] text-[#6e7a6f]">
              پیشنهادی پیدا نشد — می‌توانید همه نتایج را ببینید.
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => onCommitQuery(trimmed)}
            className="flex w-full items-center gap-2 border-t border-[#e5eae6] px-4 py-3 text-right text-[13px] font-bold text-primary transition hover:bg-primary/5"
          >
            <Search className="size-4 shrink-0" />
            <span className="min-w-0 truncate">
              {seeAllLabel.replace("{q}", trimmed)}
            </span>
          </button>
        </div>
      ) : null}

      {trimmed.length === 1 ? (
        <p className="px-4 py-3 text-[12px] text-[#6e7a6f]">
          حداقل دو حرف بنویسید…
        </p>
      ) : null}
    </div>
  );
};
