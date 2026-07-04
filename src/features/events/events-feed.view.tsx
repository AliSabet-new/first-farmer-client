"use client";

import { EventPageHeader } from "@/features/events/components/event-page-header.view";
import { EventTimelineItem } from "@/features/events/components/event-timeline-item.view";
import { EventsFeedShimmer } from "@/features/events/components/events-feed-shimmer.view";
import { useEventsFeed } from "@/features/events/api/use-events-feed.api";

export const EventsFeedView = () => {
  const { events, isLoading, isError } = useEventsFeed();

  if (isLoading) {
    return <EventsFeedShimmer />;
  }

  if (isError) {
    return (
      <div className="mx-auto min-h-screen max-w-md bg-[#f8f9fa] pb-20">
        <EventPageHeader title="رویدادها" />
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <p className="text-sm font-semibold text-gray-800">خطا در بارگذاری رویدادها</p>
          <p className="mt-2 text-sm text-gray-500">لطفاً دوباره تلاش کنید.</p>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="mx-auto min-h-screen max-w-md bg-[#f8f9fa] pb-20">
        <EventPageHeader title="رویدادها" />
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <p className="text-sm text-gray-500">رویداد آینده‌ای ثبت نشده است.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-[#f8f9fa] pb-20">
      <EventPageHeader title="رویدادها" />

      <section className="px-4 py-6">
        <div className="mb-6 rounded-2xl border border-emerald-100 bg-gradient-to-l from-emerald-50 to-white p-4">
          <p className="text-sm font-bold text-gray-900">تقویم رویدادهای کشاورزی</p>
          <p className="mt-1 text-xs leading-6 text-gray-600">
            نمایشگاه‌ها، جشنواره‌ها و رویدادهای پیش رو را دنبال کنید.
          </p>
        </div>

        <div className="space-y-5">
          {events.map((event, index) => (
            <EventTimelineItem
              key={event.id}
              event={event}
              isLast={index === events.length - 1}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
