"use client";

import Image from "next/image";

import { Link } from "@/components/link";

import type { EventCardProps } from "@/features/home/components/landing-events/components/event-card/types";

const EVENT_IMAGE_SIZES = "(max-width: 28rem) 44vw, 10rem";

export const EventCard = ({ item }: EventCardProps) => {
  return (
    <Link
      href={`/events/${item.id}`}
      className="flex h-full w-full flex-col items-center justify-center space-y-2 p-1 hover:text-black"
    >
      <div className="h-20 w-full overflow-hidden rounded-lg">
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          width={400}
          height={320}
          sizes={EVENT_IMAGE_SIZES}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex w-full min-w-0 flex-col items-start justify-center">
        <span
          className="block w-full truncate text-xs font-medium"
          title={item.title}
        >
          {item.title}
        </span>
      </div>
    </Link>
  );
};
