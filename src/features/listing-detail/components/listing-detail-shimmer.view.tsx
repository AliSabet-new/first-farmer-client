import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";

const SpecRowShimmer = ({ delayMs = 0 }: { delayMs?: number }) => (
  <div className="mb-2 flex w-full items-center justify-between border-b border-gray-100 pb-2">
    <Shimmer className="h-3.5 w-14" delayMs={delayMs} />
    <Shimmer className="h-4 w-24" delayMs={delayMs + 30} />
  </div>
);

const SimilarCardShimmer = ({ delayMs = 0 }: { delayMs?: number }) => (
  <div className="w-[44%] shrink-0 overflow-hidden rounded-md border border-gray-100 bg-white shadow-sm">
    <Shimmer rounded="none" className="aspect-[4/3] w-full" delayMs={delayMs} />
    <div className="space-y-2 p-2.5">
      <Shimmer className="h-3.5 w-full" delayMs={delayMs + 40} />
      <Shimmer className="h-3.5 w-4/5" delayMs={delayMs + 70} />
      <div className="flex items-center justify-between pt-1">
        <Shimmer className="h-3 w-12" delayMs={delayMs + 100} />
        <Shimmer className="h-3.5 w-14" delayMs={delayMs + 100} />
      </div>
    </div>
  </div>
);

type ListingDetailShimmerProps = {
  similarSectionTitle?: string;
  className?: string;
};

export const ListingDetailShimmer = ({
  similarSectionTitle = "موارد مشابه",
  className,
}: ListingDetailShimmerProps) => {
  return (
    <div
      className={cn("mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-28", className)}
      role="status"
      aria-label="در حال بارگذاری جزئیات"
    >
      <div className="fixed inset-x-0 top-0 z-50 mx-auto max-w-md bg-white/95 p-2 shadow-sm backdrop-blur-sm">
        <div className="flex flex-row-reverse items-center justify-between">
          <div className="flex flex-row-reverse items-center gap-2">
            <Shimmer rounded="full" className="h-9 w-9" />
            <Shimmer rounded="full" className="h-9 w-9" delayMs={40} />
          </div>
          <Shimmer rounded="full" className="h-9 w-9" delayMs={80} />
        </div>
      </div>

      <div className="relative mt-14">
        <Shimmer rounded="none" className="h-[322px] w-full" />
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Shimmer
              key={index}
              rounded="full"
              className={cn("h-1.5", index === 0 ? "w-5" : "w-1.5")}
              delayMs={120 + index * 30}
            />
          ))}
        </div>
        <Shimmer
          rounded="full"
          className="absolute left-3 top-3 h-6 w-12 opacity-90"
          delayMs={90}
        />
      </div>

      <section className="space-y-4 px-3 py-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <Shimmer className="h-5 w-28" delayMs={140} />
          <Shimmer rounded="lg" className="h-8 w-24" delayMs={160} />
        </div>

        <div className="space-y-3 px-1">
          <Shimmer className="h-6 w-full" delayMs={180} />
          <Shimmer className="h-6 w-4/5" delayMs={200} />
          <Shimmer className="h-4 w-44" delayMs={220} />
        </div>

        <div className="px-1 pt-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <SpecRowShimmer key={index} delayMs={240 + index * 45} />
          ))}
        </div>
      </section>

      <section className="space-y-3 px-3 pb-2">
        <Shimmer className="h-4 w-16" delayMs={480} />
        <Shimmer className="h-3.5 w-full" delayMs={500} />
        <Shimmer className="h-3.5 w-full" delayMs={520} />
        <Shimmer className="h-3.5 w-3/4" delayMs={540} />

        <div className="border-t border-gray-100 pt-4">
          <Shimmer className="mb-3 h-4 w-12" delayMs={560} />
          <div className="flex items-start gap-2">
            <Shimmer rounded="full" className="mt-0.5 h-4 w-4 shrink-0" delayMs={580} />
            <Shimmer className="h-4 w-full" delayMs={600} />
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-3 py-3">
            <Shimmer className="h-4 w-24" delayMs={620} />
            <Shimmer rounded="full" className="h-4 w-4" delayMs={640} />
          </div>
        </div>
      </section>

      <section className="mx-3 mt-2">
        <Shimmer rounded="xl" className="h-[150px] w-full" delayMs={660} />
      </section>

      <section className="mt-6 border-t border-gray-100 px-3 pt-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between border-b border-gray-100 py-3"
          >
            <div className="flex items-center gap-2">
              <Shimmer rounded="full" className="h-5 w-5" delayMs={700 + index * 50} />
              <Shimmer className="h-4 w-40" delayMs={720 + index * 50} />
            </div>
            <Shimmer rounded="full" className="h-4 w-4" delayMs={740 + index * 50} />
          </div>
        ))}
      </section>

      <section className="mt-4 px-3 pb-2">
        <Shimmer className="mb-4 h-4 w-24" delayMs={820} />

        <div className="space-y-3 rounded-2xl border border-gray-100 bg-gray-50/60 p-3">
          <Shimmer rounded="lg" className="h-20 w-full" delayMs={840} />
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Shimmer
                  key={index}
                  rounded="full"
                  className="h-6 w-6"
                  delayMs={860 + index * 25}
                />
              ))}
            </div>
            <Shimmer rounded="xl" className="h-9 w-24" delayMs={900} />
          </div>
        </div>
      </section>

      <section className="mt-6 w-full max-w-full overflow-x-hidden px-3 pb-2">
        <Shimmer className="mb-4 h-5 w-32" delayMs={940} />
        <div className="flex gap-3 overflow-x-hidden">
          <SimilarCardShimmer delayMs={960} />
          <SimilarCardShimmer delayMs={1020} />
        </div>
      </section>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-4 pb-4">
        <div className="relative">
          <Shimmer rounded="2xl" className="h-[72px] w-full" delayMs={1080} />
          <Shimmer
            rounded="full"
            className="absolute left-1/2 top-0 h-14 w-14 -translate-x-1/2 -translate-y-1/2"
            delayMs={1100}
          />
        </div>
      </div>

      <span className="sr-only">در حال بارگذاری — {similarSectionTitle}</span>
    </div>
  );
};
