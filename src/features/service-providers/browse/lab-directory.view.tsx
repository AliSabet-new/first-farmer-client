"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BadgeCheck,
  Clock3,
  Droplets,
  FlaskConical,
  Leaf,
  Map as MapIcon,
  MapPin,
  Phone,
  Search,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MobileFixedPageHeader } from "@/components/mobile-fixed-page-header.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useServiceProvidersDirectory } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceMapPath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import type { ServiceProviderPublic } from "@/features/service-providers/types";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

const fa = (n: number) => n.toLocaleString("fa-IR");

const TEST_LABELS: Record<string, string> = {
  SOIL: "تست بافت خاک و عناصر",
  WATER: "آنالیز آب کشاورزی",
  LEAF: "آنالیز برگ",
  FERTILIZER: "آنالیز کود",
  SEED: "آنالیز بذر",
  PESTICIDE_RESIDUE: "باقی‌مانده سم",
  OTHER: "سایر آزمایش‌ها",
};

type LabChip = "all" | "verified" | "SOIL" | "WATER" | "NUTRIENT";

const CHIPS: Array<{ id: LabChip; label: string }> = [
  { id: "all", label: "همه" },
  { id: "verified", label: "تأیید شده" },
  { id: "SOIL", label: "تست بافت خاک" },
  { id: "WATER", label: "آنالیز آب کشاورزی" },
  { id: "NUTRIENT", label: "آنالیز کود و برگ" },
];

export const LabDirectoryView = () => {
  const router = useRouter();
  const goBack = useNavigateBack(SERVICE_PROVIDERS_HUB_PATH);
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const [chip, setChip] = useState<LabChip>("all");
  const [sortRating, setSortRating] = useState(false);
  const debouncedSearch = useDebounce(search, 350);
  const requestHref = serviceRequestPath("LAB");
  const mapHref = serviceMapPath("LAB");

  const feed = useServiceProvidersDirectory(
    {
      category: "LAB",
      search: debouncedSearch.trim() || undefined,
      verified: chip === "verified" ? true : undefined,
      labTest: chip === "SOIL" || chip === "WATER" || chip === "NUTRIENT" ? chip : undefined,
      sort: sortRating ? "rating" : "default",
    },
    true,
  );

  const items = feed.data ?? [];
  const total = items.length;
  const hasQuery = Boolean(debouncedSearch.trim() || chip !== "all");

  const goToOpenRequest = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(withReturnQuery("/auth/signin", requestHref));
      return;
    }
    router.push(requestHref);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#faf9f6] pb-28 text-[#1a1c1a]" dir="rtl">
      <MobileFixedPageHeader
        title="آزمایشگاه‌ها"
        onBack={goBack}
        borderClassName="border-transparent"
        className="bg-[#faf9f6]/90 shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
        footer={
          <div className="space-y-3 px-4 pb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 size-5 -translate-y-1/2 text-[#004f28]" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="جستجوی نام آزمایشگاه، شهر یا استان..."
                className="h-12 rounded-full border-0 bg-white pr-11 pl-10 text-sm shadow-[0_2px_8px_-2px_rgba(26,28,26,0.06)] placeholder:text-[#6f7a6f]"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-[#3f4940]"
                  aria-label="پاک کردن جستجو"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
            <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {CHIPS.map((item) => {
                const active = chip === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChip(item.id)}
                    className={cn(
                      "flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-semibold transition active:scale-95",
                      active
                        ? "bg-[#004f28] text-white shadow-sm"
                        : "bg-white text-[#1a1c1a] shadow-[0_1px_4px_rgba(0,0,0,0.04)]",
                    )}
                  >
                    {item.id === "verified" ? <BadgeCheck className="size-3.5" /> : null}
                    {item.id === "SOIL" ? <FlaskConical className={cn("size-3.5", active ? "text-white" : "text-[#004f28]")} /> : null}
                    {item.id === "WATER" ? <Droplets className={cn("size-3.5", active ? "text-white" : "text-[#006d39]")} /> : null}
                    {item.id === "NUTRIENT" ? <Leaf className={cn("size-3.5", active ? "text-white" : "text-[#004f34]")} /> : null}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
      />

      <main className="flex-1 space-y-4 px-4 pt-[calc(12.75rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between px-1 text-[12px]">
          <p className="flex items-center gap-2 font-semibold text-[#1a1c1a]">
            <span className="inline-flex size-2.5 animate-pulse rounded-full bg-[#006d39]" />
            {fa(total)} آزمایشگاه آماده پذیرش نمونه
          </p>
          <button
            type="button"
            onClick={() => setSortRating((value) => !value)}
            className={cn("font-medium", sortRating ? "text-[#004f28]" : "text-[#3f4940]")}
          >
            بیشترین امتیاز
          </button>
        </div>

        {feed.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : null}

        {!feed.isLoading && items.length === 0 ? (
          <div className="rounded-xl bg-white px-6 py-12 text-center shadow-sm">
            <p className="text-sm font-bold">{hasQuery ? "نتیجه‌ای پیدا نشد" : "هنوز آزمایشگاهی ثبت نشده"}</p>
            <p className="mt-1.5 text-xs leading-5 text-[#3f4940]">
              {hasQuery
                ? "عبارت یا فیلتر دیگری را امتحان کنید"
                : "می‌توانید درخواست آزمایش ثبت کنید تا آزمایشگاه‌ها پیشنهاد بفرستند"}
            </p>
            <Button
              className="mt-5 rounded-xl bg-[#004f28] hover:bg-[#006a37]"
              onClick={hasQuery ? () => { setSearch(""); setChip("all"); } : goToOpenRequest}
            >
              {hasQuery ? "پاک کردن فیلتر" : "ثبت درخواست آزمایش"}
            </Button>
          </div>
        ) : null}

        {items.map((item) => (
          <LabCard key={item.id} provider={item} />
        ))}

        <section className="flex items-start gap-3 rounded-xl bg-[#edf2ec] p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#004f28]/10 text-[#004f28]">
            <FlaskConical className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold">راهنمای نمونه‌برداری صحیح خاک</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#3f4940]">
              برای نتیجه دقیق‌تر، نمونه را از عمق ۰ تا ۳۰ و ۳۰ تا ۶۰ سانتی‌متر، با الگوی زیگزاگ بردارید. آزمایشگاه پس از ثبت درخواست برای هماهنگی دریافت نمونه با شما تماس می‌گیرد.
            </p>
            <button
              type="button"
              onClick={goToOpenRequest}
              className="mt-2 text-[12px] font-semibold text-[#004f28]"
            >
              ثبت درخواست نمونه‌برداری
            </button>
          </div>
        </section>
      </main>

      {items.length > 0 ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
          <Link
            href={mapHref}
            className="pointer-events-auto flex h-12 items-center gap-2 rounded-full bg-[#004f28] px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-4px_rgba(0,106,55,0.28)] transition active:scale-95"
          >
            <MapIcon className="size-5" />
            نمایش روی نقشه
          </Link>
        </div>
      ) : null}
    </div>
  );
};

const readLabSpecialty = (
  specialtyPayload: ServiceProviderPublic["specialtyPayload"],
): Record<string, unknown> => {
  if (!specialtyPayload || typeof specialtyPayload !== "object") return {};
  const nested = specialtyPayload.LAB;
  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    return nested as Record<string, unknown>;
  }
  return specialtyPayload;
};

const LabCard = ({ provider }: { provider: ServiceProviderPublic }) => {
  const specialty = readLabSpecialty(provider.specialtyPayload);
  const name = provider.displayName?.trim() || provider.name;
  const location = [provider.cityName, provider.provinceName].filter(Boolean).join("، ");
  const place = [location, provider.address].filter(Boolean).join("، ");
  const verified = (provider.trustLevel ?? 0) >= 2;
  const testMenu = Array.isArray(specialty.testMenu)
    ? specialty.testMenu.map(String).filter(Boolean)
    : [];
  const tests = testMenu.map((id) => TEST_LABELS[id] ?? id).slice(0, 3);
  const phone = provider.contactPhone?.trim() || null;
  const orderHref = serviceRequestPath("LAB", { targetServiceProfileId: provider.id });
  const profileHref = serviceProviderPublicPath(provider.slug);
  const hoursNotes =
    typeof specialty.hoursNotes === "string" ? specialty.hoursNotes.trim() : "";
  const accreditationNotes =
    typeof specialty.accreditationNotes === "string"
      ? specialty.accreditationNotes.trim()
      : "";
  const turnaroundDays = Number(specialty.turnaroundDays);
  const startingPrice = Number(specialty.startingPrice);
  const hasTurnaround = Number.isFinite(turnaroundDays) && turnaroundDays > 0;
  const hasStartingPrice = Number.isFinite(startingPrice) && startingPrice > 0;
  const status = specialty.samplePickup
    ? "جمع‌آوری نمونه"
    : hoursNotes
      ? hoursNotes
      : "پذیرش فعال";
  const badge = accreditationNotes || (verified ? "تأیید شده" : null);

  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-[0_4px_16px_-4px_rgba(26,28,26,0.08)]">
      <Link href={profileHref} className="relative block h-28 bg-[#e8e8e5]">
        {provider.coverUrl ? (
          <Image src={provider.coverUrl} alt="" fill className="object-cover" unoptimized />
        ) : (
          <div className="flex size-full items-center justify-center bg-linear-to-br from-[#d7efe0] to-[#9df6b4] text-[#004f28]">
            <FlaskConical className="size-10" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-white via-white/30 to-transparent" />
        {badge ? (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#004f28] shadow-sm">
            <BadgeCheck className="size-3.5" />
            {badge}
          </span>
        ) : null}
        <span className="absolute left-2.5 top-2.5 inline-flex max-w-[46%] items-center gap-1 truncate rounded-full bg-[#87f6a9] px-2 py-0.5 text-[11px] font-medium text-[#00723b]">
          <span className="size-1.5 rounded-full bg-[#00723b]" />
          {status}
        </span>
      </Link>

      <div className="relative z-10 -mt-5 space-y-2.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[18px] font-bold leading-7">
              <Link href={profileHref}>{name}</Link>
            </h2>
            {place ? (
              <p className="mt-0.5 flex items-start gap-1 text-[13px] leading-5 text-[#3f4940]">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#6f7a6f]" />
                <span>{place}</span>
              </p>
            ) : null}
          </div>
          {verified ? (
            <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[#edf2ec] px-2 py-1 text-[12px] font-semibold text-[#004f28]">
              <BadgeCheck className="size-3.5" />
              تأیید شده
            </div>
          ) : null}
        </div>

        {hasTurnaround || hasStartingPrice ? (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#3f4940]">
            {hasTurnaround ? (
              <span className="inline-flex items-center gap-1">
                <Clock3 className="size-4 text-[#004f28]" />
                پاسخگویی:{" "}
                <strong className="font-semibold text-[#1a1c1a]">
                  {fa(turnaroundDays)} روز کاری
                </strong>
              </span>
            ) : null}
            {hasStartingPrice ? (
              <span className="inline-flex items-center gap-1">
                شروع تعرفه:{" "}
                <strong className="font-semibold text-[#1a1c1a]">
                  {fa(Math.round(startingPrice))} تومان
                </strong>
              </span>
            ) : null}
          </div>
        ) : null}

        {tests.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {tests.map((label) => (
              <span key={label} className="rounded-md bg-[#edf2ec] px-2.5 py-1 text-[11px] font-medium text-[#004f28]">
                {label}
              </span>
            ))}
          </div>
        ) : null}

        <div className="flex gap-2 pt-1">
          {phone ? (
            <a
              href={`tel:${phone}`}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#004f28] text-[12px] font-semibold text-white"
            >
              <Phone className="size-4" />
              تماس مستقیم
            </a>
          ) : null}
          <Link
            href={orderHref}
            className={cn(
              "flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#edf2ec] text-[12px] font-semibold text-[#004f28]",
              phone ? "flex-1" : "w-full",
            )}
          >
            <FlaskConical className="size-4" />
            ثبت سفارش نمونه
          </Link>
        </div>
      </div>
    </article>
  );
};
