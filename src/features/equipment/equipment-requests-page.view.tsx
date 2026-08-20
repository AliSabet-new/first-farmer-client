"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft } from "lucide-react";

import {
  ProfileListingsEmpty,
  ProfileListingsShell,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";
import {
  useIncomingEquipmentRequests,
  useMyEquipmentRequests,
} from "@/features/equipment/api/use-equipment.api";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_MODE_LABELS,
  EQUIPMENT_REQUEST_STATUS_LABELS,
  type EquipmentRequest,
} from "@/features/equipment/types";
import { cn } from "@/lib/utils";

type Tab = "mine" | "incoming";

export const EquipmentRequestsPageView = () => {
  const [tab, setTab] = useState<Tab>("mine");
  const mine = useMyEquipmentRequests();
  const incoming = useIncomingEquipmentRequests(tab === "incoming");

  const active = tab === "mine" ? mine : incoming;
  const items = active.data ?? [];
  const isLoading = active.isLoading;

  return (
    <ProfileListingsShell
      title="درخواست‌های ماشین"
      subtitle="درخواست‌های پهپاد و کمباین — ارسال و دریافت پیشنهاد"
      newHref="/equipment"
      newLabel="مشاهده ماشین‌ها"
      backHref="/profile"
      // Hidden until business APIs are ready
      // backHref="/profile/business"
    >
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-muted/40 p-1">
        <button
          type="button"
          onClick={() => setTab("mine")}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition",
            tab === "mine" ? "bg-background shadow-sm" : "text-muted-foreground",
          )}
        >
          درخواست‌های من
        </button>
        <button
          type="button"
          onClick={() => setTab("incoming")}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition",
            tab === "incoming" ? "bg-background shadow-sm" : "text-muted-foreground",
          )}
        >
          دریافتی‌ها
        </button>
      </div>

      {isLoading ? <ProfileListingsSkeleton /> : null}

      {!isLoading && items.length === 0 ? (
        <ProfileListingsEmpty
          title={tab === "mine" ? "درخواستی ثبت نکرده‌اید" : "درخواست دریافتی ندارید"}
          description={
            tab === "mine"
              ? "از صفحه پهپاد یا کمباین با دکمه بلندگو درخواست عمومی ثبت کنید، یا از جزئیات هر ماشین درخواست مستقیم بفرستید."
              : "وقتی کسی برای خدمت شما درخواست عمومی یا مستقیم بفرستد اینجا دیده می‌شود."
          }
          actionHref={tab === "mine" ? "/equipment/drone" : "/profile"}
          actionLabel={tab === "mine" ? "صفحه پهپاد" : "پروفایل"}
          // Hidden until business APIs are ready
          // actionHref={tab === "mine" ? "/equipment/drone" : "/profile/business"}
          // actionLabel={tab === "mine" ? "صفحه پهپاد" : "کسب‌وکار من"}
        />
      ) : null}

      {!isLoading && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      ) : null}
    </ProfileListingsShell>
  );
};

const RequestCard = ({ request }: { request: EquipmentRequest }) => (
  <Link
    href={`/equipment/requests/${request.id}`}
    className={cn(
      "block rounded-xl border border-border bg-card p-4 transition",
      "hover:border-primary/30 active:scale-[0.99]",
    )}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="font-semibold">{request.title}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {EQUIPMENT_KIND_LABELS[request.equipmentKind]}
          {" · "}
          {EQUIPMENT_MODE_LABELS[request.mode]}
          {request.cityName ? ` · ${request.cityName}` : ""}
        </p>
      </div>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground/50" />
    </div>
    <div className="mt-2 flex items-center justify-between text-xs">
      <span
        className={cn(
          "rounded-full px-2 py-0.5 font-medium",
          (request.status === "OPEN" || request.status === "QUOTED") && "bg-amber-50 text-amber-700",
          request.status === "ACCEPTED" && "bg-sky-50 text-sky-700",
          request.status === "COMPLETED" && "bg-emerald-50 text-emerald-700",
          request.status === "CANCELLED" && "bg-slate-100 text-slate-600",
        )}
      >
        {EQUIPMENT_REQUEST_STATUS_LABELS[request.status]}
      </span>
      {request.quotes?.length ? (
        <span className="text-muted-foreground">
          {request.quotes.length.toLocaleString("fa-IR")} پیشنهاد
        </span>
      ) : null}
    </div>
  </Link>
);
