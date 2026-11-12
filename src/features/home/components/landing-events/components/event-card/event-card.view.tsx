"use client";

import { CalendarDays, MapPin } from "lucide-react";
import { Image } from "@/components/app-image";

import { Link } from "@/components/link";

import type { EventCardProps } from "@/features/home/components/landing-events/components/event-card/types";

const EVENT_IMAGE_SIZES = "(max-width: 28rem) 72vw, 20rem";
const EVENT_IMAGE_QUALITY = 60;

const formatEventDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("fa-IR", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Tehran",
  }).format(date);
};

export const EventCard = ({ item }: EventCardProps) => {
  const dateLabel = formatEventDate(item.startsAt);

  return (
    <Link
      href={`/events/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-card ring-1 ring-border/60 transition duration-200 hover:-translate-y-0.5 hover:ring-primary/30 hover:shadow-[0_16px_32px_-20px_rgba(0,140,69,0.45)]"
    >
      <div className="relative aspect-[2.25/1] overflow-hidden bg-muted">
        {item.coverImageUrl ? (
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={EVENT_IMAGE_SIZES}
            quality={EVENT_IMAGE_QUALITY}
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-linear-to-br from-primary/15 via-muted to-secondary/10">
            <CalendarDays className="size-8 text-primary/45" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-black/20 to-transparent" />
      </div>

      <div className="flex flex-col gap-1.5 px-3 py-2.5 text-right">
        <h3 className="line-clamp-1 text-[13px] font-bold leading-tight text-foreground">
          {item.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
          {dateLabel ? (
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={12} className="shrink-0 text-primary/70" />
              <span className="tabular-nums" dir="rtl">
                {dateLabel}
              </span>
            </span>
          ) : null}

          {item.location ? (
            <span className="inline-flex max-w-full items-center gap-1 truncate">
              <MapPin size={12} className="shrink-0 text-primary/70" />
              <span className="truncate">{item.location}</span>
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
};
