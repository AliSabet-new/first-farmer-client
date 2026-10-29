"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchCompareResolve,
} from "@/features/compare/api/use-compare.api";
import { pathForCompareResolve } from "@/features/compare/compare-resolve.utils";
import { trackCompareEvent } from "@/features/compare/compare.analytics";

import "@/features/compare/compare-ui.css";

/** Legacy /compare/explore — re-resolve and hand off to pulse or native feed. */
export const CompareExploreView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") ?? searchParams.get("search") ?? "").trim();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (!q) {
        router.replace("/compare");
        return;
      }

      trackCompareEvent("marketplace_pulse_opened", { q, legacyExplore: true });

      try {
        const result = await fetchCompareResolve(q);
        if (cancelled) return;
        trackCompareEvent("compare_resolve_routed", {
          destination: result.destination,
          via: "legacy_explore",
          confidence: result.confidence,
          lane: result.primaryLane,
        });
        if (result.destination === "clarify") {
          router.replace(`/compare/search?q=${encodeURIComponent(result.q)}`);
          return;
        }
        const path = pathForCompareResolve(result);
        if (path) {
          router.replace(path);
          return;
        }
        setFailed(true);
        toast.message("نتیجه‌ای در میدان یا بازار پیدا نشد");
        router.replace("/compare");
      } catch {
        if (cancelled) return;
        setFailed(true);
        toast.error("هدایت ناموفق بود");
        router.replace("/compare");
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [q, router]);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md space-y-3 bg-[#f3f6f1] px-4 py-6" dir="rtl">
      <Skeleton className="h-28 w-full rounded-[1.35rem]" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      <p className="text-center text-xs text-muted-foreground">
        {failed ? "در حال بازگشت…" : "در حال هدایت به بهترین مسیر…"}
      </p>
    </div>
  );
};
