"use client";

import {
  BarChart3,
  ChevronLeft,
  MapPin,
  TreeDeciduous,
  TriangleAlert,
  Wheat,
} from "lucide-react";

import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";
import { AnalyticsSelectionDrawer } from "@/features/analytics/components/analytics-selection-drawer.view";
import { useAnalyticsDrawer } from "@/features/analytics/store/use-analytics-drawer";
import { useProvinces } from "@/features/ads/api/use-locations.api";

const STEPS = [
  "نوع محصول (زراعی یا باغی) را انتخاب کنید",
  "استان و در صورت نیاز شهر را مشخص کنید",
  "نمودار و خلاصه آمار منطقه را ببینید",
] as const;

export const AnalyticsPageView = () => {
  const { open } = useAnalyticsDrawer();
  const { data: provinces = [] } = useProvinces();
  const provinceCount =
    provinces.length > 0 ? provinces.length.toLocaleString("fa-IR") : "۳۱";

  return (
    <InfoPageShell
      title="آمار و گزارشات"
      subtitle="تحلیل بازار منطقه‌ای محصولات"
      backHref="/services"
      contentClassName="space-y-5"
    >
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="border-b border-border/70 bg-gradient-to-br from-primary/12 via-primary/5 to-background px-5 py-5">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/15">
              <BarChart3 className="size-5" />
            </span>
            <div className="min-w-0 space-y-1.5">
              <h2 className="text-base font-bold leading-7 text-foreground">
                وضعیت بازار محصولات کشاورزی
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                بر اساس محصولات ثبت‌شده برای فروش در اول‌کشاورز
              </p>
            </div>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-3 divide-x divide-border">
          <StatCell
            icon={MapPin}
            value={provinceCount}
            label="استان"
            tone="text-sky-600 bg-sky-50"
          />
          <StatCell
            icon={Wheat}
            value="زراعی"
            label="محصولات"
            tone="text-primary bg-primary/10"
          />
          <StatCell
            icon={TreeDeciduous}
            value="باغی"
            label="محصولات"
            tone="text-amber-700 bg-amber-50"
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border/70 px-4 py-3">
          <h3 className="text-sm font-bold text-foreground">چطور استفاده کنم؟</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">سه قدم تا مشاهده آمار منطقه</p>
        </div>

        <ol className="divide-y divide-border/70">
          {STEPS.map((step, index) => (
            <li key={step} className="flex min-w-0 items-start gap-3 px-4 py-3.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {(index + 1).toLocaleString("fa-IR")}
              </span>
              <p className="min-w-0 text-sm leading-6 text-foreground">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-700" />
        <p className="min-w-0 text-xs leading-6 text-amber-900/80">
          این آمار فقط بر اساس ثبت‌های فروش در پلتفرم است و لزوماً وضعیت واقعی کشت منطقه را
          نشان نمی‌دهد.
        </p>
      </section>

      <button
        type="button"
        onClick={open}
        className="flex w-full min-w-0 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 active:scale-[0.99]"
      >
        <BarChart3 className="size-4" />
        مشاهده آمار منطقه
        <ChevronLeft className="size-4 opacity-80" />
      </button>

      <AnalyticsSelectionDrawer />
    </InfoPageShell>
  );
};

const StatCell = ({
  icon: Icon,
  value,
  label,
  tone,
}: {
  icon: typeof MapPin;
  value: string;
  label: string;
  tone: string;
}) => (
  <div className="flex min-w-0 flex-col items-center gap-2 px-2 py-4 text-center">
    <span className={`flex size-9 items-center justify-center rounded-xl ${tone}`}>
      <Icon className="size-4" />
    </span>
    <div className="min-w-0">
      <p className="truncate text-sm font-bold text-foreground">{value}</p>
      <p className="truncate text-[10px] text-muted-foreground">{label}</p>
    </div>
  </div>
);
