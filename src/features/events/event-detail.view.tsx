"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useCallback } from "react";
import { CalendarClock, Clock, MapPin, UserRound } from "lucide-react";
import { PhotoSlider } from "react-photo-view";
import { Swiper, SwiperSlide } from "swiper/react";
import { toast } from "sonner";

import { EventDetailShimmer } from "@/features/events/components/event-detail-shimmer.view";
import { EventMiniCard } from "@/features/events/components/event-mini-card.view";
import { EventPageHeader } from "@/features/events/components/event-page-header.view";
import { useEventDetail } from "@/features/events/api/use-event-detail.api";
import { useEventsFeed } from "@/features/events/api/use-events-feed.api";
import { useGalleryUrlSync } from "@/hooks/use-gallery-url-sync";
import { useDurableDetailLoading } from "@/providers/durable-query-cache-provider";

import "swiper/css";
import "react-photo-view/dist/react-photo-view.css";

type EventDetailViewProps = {
  eventId: number;
};

export const EventDetailView = ({ eventId }: EventDetailViewProps) => {
  const { event, isLoading } = useEventDetail(eventId);
  const showLoading = useDurableDetailLoading(Boolean(event), isLoading);
  const { events: allEvents } = useEventsFeed();

  const photoUrls = event?.images.map((image) => image.url) ?? [];
  const { openPhoto, visiblePhotoIndex, closePhoto, onPhotoIndexChange } = useGalleryUrlSync({
    photoCount: photoUrls.length,
  });

  const relatedEvents = allEvents.filter((item) => item.id !== eventId).slice(0, 8);

  const handleShare = useCallback(async () => {
    if (!event) return;

    const url = window.location.href.split("?")[0];

    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      toast.success("لینک رویداد کپی شد");
    } catch {
      // cancelled
    }
  }, [event]);

  if (showLoading) {
    return <EventDetailShimmer />;
  }

  if (!event) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center bg-[#f8f9fa] px-6 pb-20 text-center">
        <p className="text-sm font-semibold text-gray-800">رویداد یافت نشد</p>
        <Link href="/events" className="mt-4 text-sm font-semibold text-newreezGreen">
          بازگشت به رویدادها
        </Link>
      </div>
    );
  }

  const heroImage = event.coverImageUrl ?? photoUrls[0] ?? null;

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-[#f8f9fa] pb-20">
      <EventPageHeader title="جزئیات رویداد" onShare={handleShare} />

      <main>
        <div className="relative aspect-[4/3] max-h-[320px] w-full overflow-hidden bg-gray-100">
          {heroImage ? (
            <>
              <button
                type="button"
                onClick={() => openPhoto(0)}
                className="block h-full w-full cursor-zoom-in"
                aria-label="نمایش تصویر"
              >
                <Image
                  src={heroImage}
                  alt={event.title}
                  fill
                  priority
                  sizes="(max-width: 28rem) 100vw"
                  className="object-cover"
                />
              </button>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-gray-200">
              <span className="text-4xl font-bold text-emerald-700/80">
                {event.title.charAt(0) || "ر"}
              </span>
            </div>
          )}

          <div className="absolute bottom-4 left-1/2 z-10 flex w-[92%] max-w-sm -translate-x-1/2 items-center justify-center gap-0 rounded-full border border-white/50 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-sm">
            <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-gray-700">
              <Clock size={14} className="shrink-0 text-newreezGreen" />
              <span className="truncate">{event.dateLabel}</span>
            </div>
            <div className="mx-2 h-5 w-px bg-gray-200" />
            <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-gray-700">
              <MapPin size={14} className="shrink-0 text-newreezGreen" />
              <span className="truncate">{event.locationLabel}</span>
            </div>
          </div>
        </div>

        <div className="px-4">
          <article className="-mt-2 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="space-y-4 p-5">
              <h2 className="text-lg font-bold leading-8 text-gray-900">{event.title}</h2>

              <div className="flex flex-wrap items-center gap-2">
                {event.category ? (
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {event.category}
                  </span>
                ) : null}
                {event.endTimeLabel ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                    <CalendarClock size={12} />
                    تا {event.endTimeLabel}
                  </span>
                ) : null}
              </div>

              <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                {event.description || "توضیحاتی برای این رویداد ثبت نشده است."}
              </p>

              {event.executor || event.sponsor ? (
                <div className="space-y-2 border-t border-gray-100 pt-4">
                  {event.executor ? (
                    <div className="flex items-start gap-2 text-sm text-gray-700">
                      <UserRound size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                      <div>
                        <span className="font-semibold text-gray-900">برگزارکننده: </span>
                        {event.executor}
                      </div>
                    </div>
                  ) : null}
                  {event.sponsor ? (
                    <div className="flex items-start gap-2 text-sm text-gray-700">
                      <UserRound size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                      <div>
                        <span className="font-semibold text-gray-900">حامی: </span>
                        {event.sponsor}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </article>

          {relatedEvents.length > 0 ? (
            <section className="mt-8 w-full max-w-full overflow-x-hidden pb-2">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">دیگر رویدادها</h3>
                <Link href="/events" className="text-sm font-semibold text-newreezGreen">
                  مشاهده همه
                </Link>
              </div>
              <Swiper
                spaceBetween={12}
                slidesPerView={2.15}
                dir="rtl"
                className="w-full max-w-full [&_.swiper-slide]:!h-auto [&_.swiper-wrapper]:!h-auto"
              >
                {relatedEvents.map((relatedEvent) => (
                  <SwiperSlide key={relatedEvent.id}>
                    <EventMiniCard event={relatedEvent} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </section>
          ) : null}
        </div>
      </main>

      {photoUrls.length > 0 ? (
        <PhotoSlider
          images={photoUrls.map((src, index) => ({ src, key: index }))}
          visible={visiblePhotoIndex >= 0}
          index={visiblePhotoIndex >= 0 ? visiblePhotoIndex : 0}
          onClose={closePhoto}
          onIndexChange={onPhotoIndexChange}
          maskOpacity={0.92}
          bannerVisible={false}
        />
      ) : null}
    </div>
  );
};
