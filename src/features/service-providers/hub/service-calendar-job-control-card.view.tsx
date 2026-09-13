"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageCircle,
  Play,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  SERVICE_DAY_PART_LABELS,
  SERVICE_DAY_PARTS,
  compareYmd,
  formatJalaliYmdShort,
  isoToJalaliYmd,
  jalaliRangeToPartWindow,
  type JalaliYmd,
  type ServiceDayPart,
} from "@/features/service-providers/components/service-calendar.utils";
import {
  usePatchServiceJobStatus,
  useProposeServiceReschedule,
} from "@/features/service-providers/api/use-service-jobs.api";
import { serviceJobDetailPath } from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_REQUEST_STATUS_LABELS,
  formatServiceWindow,
  type ServiceAvailabilitySlot,
  type ServiceEquipmentOutage,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";
import { cn } from "@/lib/utils";

const parseCoord = (value?: string | number | null) => {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
};

const statusTone = (status: string) => {
  if (status === "DELAYED") return "bg-orange-100 text-orange-900";
  if (status === "IN_PROGRESS") return "bg-emerald-100 text-emerald-900";
  if (status === "ACCEPTED") return "bg-sky-100 text-sky-900";
  return "bg-slate-100 text-slate-700";
};

export type CalendarJobControlModel = {
  id: number;
  title: string;
  status: string;
  category?: string | null;
  jobLatitude?: string | number | null;
  jobLongitude?: string | number | null;
  conversationPublicId?: string | null;
  proposedRescheduleFrom?: string | null;
  proposedRescheduleTo?: string | null;
  windowLabel?: string | null;
};

export const jobFromSlot = (
  slot: ServiceAvailabilitySlot,
): CalendarJobControlModel | null => {
  if (slot.bookedByRequestId == null) return null;
  const job = slot.job;
  return {
    id: slot.bookedByRequestId,
    title: job?.title?.trim() || `کار #${slot.bookedByRequestId}`,
    status: job?.status ?? "ACCEPTED",
    category: job?.category,
    jobLatitude: job?.jobLatitude,
    jobLongitude: job?.jobLongitude,
    conversationPublicId: job?.conversationPublicId,
    proposedRescheduleFrom: job?.proposedRescheduleFrom,
    proposedRescheduleTo: job?.proposedRescheduleTo,
    windowLabel: formatDaysOnly(slot.startsAt, slot.endsAt),
  };
};

const formatDaysOnly = (from?: string | null, to?: string | null) => {
  const a = from ? isoToJalaliYmd(from) : null;
  let b = to ? isoToJalaliYmd(to) : null;
  if (!a && !b) return null;
  if (to && b) {
    const end = new Date(to);
    if (
      !Number.isNaN(end.getTime()) &&
      end.getHours() === 0 &&
      end.getMinutes() === 0 &&
      end.getSeconds() === 0
    ) {
      const inclusive = new Date(
        end.getFullYear(),
        end.getMonth(),
        end.getDate() - 1,
      );
      b = isoToJalaliYmd(inclusive.toISOString()) ?? b;
    }
  }
  if (a && b) {
    return compareYmd(a, b) === 0
      ? formatJalaliYmdShort(a)
      : `${formatJalaliYmdShort(a)} تا ${formatJalaliYmdShort(b)}`;
  }
  return formatJalaliYmdShort(a ?? b!);
};

type ServiceCalendarJobControlCardProps = {
  job: CalendarJobControlModel;
  slots: ServiceAvailabilitySlot[];
  outages: ServiceEquipmentOutage[];
  compact?: boolean;
  className?: string;
};

export const ServiceCalendarJobControlCard = ({
  job,
  slots,
  outages,
  compact = false,
  className,
}: ServiceCalendarJobControlCardProps) => {
  const patchStatus = usePatchServiceJobStatus();
  const proposeReschedule = useProposeServiceReschedule();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleFrom, setRescheduleFrom] = useState<JalaliYmd | null>(null);
  const [rescheduleTo, setRescheduleTo] = useState<JalaliYmd | null>(null);
  const [rescheduleDayPart, setRescheduleDayPart] =
    useState<ServiceDayPart>("MORNING");

  const status = job.status as ServiceRequestStatus | string;
  const canStart = status === "ACCEPTED";
  const canComplete = status === "IN_PROGRESS";
  const canCancel = status === "ACCEPTED" || status === "DELAYED";
  const canPropose = status === "DELAYED";
  const cancelReasonRequired = canCancel;
  const cancelReady =
    !cancelReasonRequired || cancelReason.trim().length >= 10;

  const isLive =
    job.category != null &&
    isServiceCategoryPhase0(job.category) &&
    SERVICE_CATEGORY_CONFIG[job.category].locationPolicy === "LIVE";
  const hasJobPin =
    parseCoord(job.jobLatitude) != null && parseCoord(job.jobLongitude) != null;
  const startBlocked = canStart && isLive && !hasJobPin;

  const rescheduleSingleDay = Boolean(
    rescheduleFrom &&
      rescheduleTo &&
      compareYmd(rescheduleFrom, rescheduleTo) === 0,
  );
  const rescheduleIso = useMemo(() => {
    if (!rescheduleFrom || !rescheduleTo) return null;
    return jalaliRangeToPartWindow(
      rescheduleFrom,
      rescheduleTo,
      rescheduleDayPart,
    );
  }, [rescheduleFrom, rescheduleTo, rescheduleDayPart]);

  const proposedLabel = formatServiceWindow(
    job.proposedRescheduleFrom,
    job.proposedRescheduleTo,
  );
  const chatHref = job.conversationPublicId
    ? `/chats/${job.conversationPublicId}`
    : null;
  const busy = patchStatus.isPending || proposeReschedule.isPending;
  const statusLabel =
    SERVICE_REQUEST_STATUS_LABELS[status as ServiceRequestStatus] ?? status;

  return (
    <article
      className={cn(
        "rounded-xl border bg-white p-3 shadow-sm",
        status === "DELAYED"
          ? "border-orange-200"
          : status === "IN_PROGRESS"
            ? "border-emerald-200"
            : "border-slate-200/80",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-extrabold text-slate-900">
            {job.title}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                statusTone(status),
              )}
            >
              {statusLabel}
            </span>
            {job.windowLabel ? (
              <span className="text-[10px] font-medium text-slate-500">
                {job.windowLabel}
              </span>
            ) : null}
          </div>
          {canPropose ? (
            <p className="mt-1.5 text-[11px] leading-5 text-orange-800">
              {proposedLabel
                ? `پیشنهاد شما: ${proposedLabel} — منتظر تأیید کشاورز`
                : "نیاز به پیشنهاد زمان جایگزین"}
            </p>
          ) : null}
        </div>
        <Link
          href={serviceJobDetailPath(job.id)}
          className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-slate-600"
        >
          جزئیات
          <ExternalLink className="size-3" />
        </Link>
      </div>

      {!cancelOpen && !rescheduleOpen ? (
        <div
          className={cn(
            "mt-2.5 grid gap-1.5",
            compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3",
          )}
        >
          {canStart ? (
            <Button
              type="button"
              size="sm"
              className="h-9 rounded-xl bg-emerald-600 text-[11px] font-bold hover:bg-emerald-700"
              disabled={busy || startBlocked}
              title={
                startBlocked
                  ? "این کار پین محل ندارد؛ از جزئیات پیگیری کنید."
                  : undefined
              }
              onClick={() =>
                patchStatus.mutate({
                  jobId: job.id,
                  status: "IN_PROGRESS",
                })
              }
            >
              {patchStatus.isPending &&
              patchStatus.variables?.status === "IN_PROGRESS" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Play className="size-3.5" />
              )}
              شروع کار
            </Button>
          ) : null}
          {canComplete ? (
            <Button
              type="button"
              size="sm"
              className="h-9 rounded-xl bg-emerald-700 text-[11px] font-bold hover:bg-emerald-800"
              disabled={busy}
              onClick={() =>
                patchStatus.mutate({
                  jobId: job.id,
                  status: "COMPLETED",
                })
              }
            >
              {patchStatus.isPending &&
              patchStatus.variables?.status === "COMPLETED" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              اتمام
            </Button>
          ) : null}
          {canPropose ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 rounded-xl border-orange-200 bg-orange-50 text-[11px] font-bold text-orange-900"
              disabled={busy}
              onClick={() => {
                setRescheduleOpen(true);
                setCancelOpen(false);
              }}
            >
              <CalendarClock className="size-3.5" />
              {proposedLabel ? "ویرایش زمان" : "پیشنهاد زمان"}
            </Button>
          ) : null}
          {canCancel ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 rounded-xl border-rose-200 text-[11px] font-bold text-rose-700"
              disabled={busy}
              onClick={() => {
                setCancelReason("");
                setCancelOpen(true);
                setRescheduleOpen(false);
              }}
            >
              <X className="size-3.5" />
              لغو
            </Button>
          ) : null}
          {chatHref ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 rounded-xl text-[11px] font-bold"
              asChild
            >
              <Link href={chatHref}>
                <MessageCircle className="size-3.5" />
                چت
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}

      {startBlocked && !cancelOpen && !rescheduleOpen ? (
        <p className="mt-2 text-[10px] leading-4 text-amber-800">
          شروع کار روی نقشه نیاز به پین محل دارد — از صفحه جزئیات پیگیری کنید.
        </p>
      ) : null}

      {cancelOpen ? (
        <div className="mt-2.5 space-y-2 rounded-xl border border-rose-100 bg-rose-50/70 p-2.5">
          <p className="text-[11px] leading-5 text-rose-900">
            با لغو، زمان برنامه‌ریزی‌شده آزاد می‌شود و کشاورز مطلع می‌شود.
          </p>
          <Textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="دلیل لغو (حداقل ۱۰ نویسه)"
            className="min-h-[72px] resize-none border-rose-200 bg-white text-[12px]"
            maxLength={1000}
          />
          <div className="flex gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 flex-1 rounded-lg bg-white text-[11px]"
              disabled={busy}
              onClick={() => setCancelOpen(false)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              className="h-8 flex-1 rounded-lg text-[11px]"
              disabled={busy || !cancelReady}
              onClick={() =>
                patchStatus.mutate(
                  {
                    jobId: job.id,
                    status: "CANCELLED",
                    cancelReason: cancelReason.trim(),
                  },
                  {
                    onSuccess: () => {
                      setCancelOpen(false);
                      setCancelReason("");
                    },
                  },
                )
              }
            >
              {patchStatus.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : null}
              تأیید لغو
            </Button>
          </div>
        </div>
      ) : null}

      {rescheduleOpen ? (
        <div className="mt-2.5 space-y-2 rounded-xl border border-orange-100 bg-orange-50/60 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold text-orange-950">
              پیشنهاد زمان جایگزین
            </p>
            <button
              type="button"
              className="text-[11px] font-semibold text-orange-800"
              onClick={() => setRescheduleOpen(false)}
            >
              بستن
            </button>
          </div>
          <ServiceAvailabilityCalendar
            mode="range-pick"
            slots={slots}
            outages={outages}
            disableOutageDays
            selectedFrom={rescheduleFrom}
            selectedTo={rescheduleTo}
            onRangeChange={(from, to) => {
              setRescheduleFrom(from);
              setRescheduleTo(to);
            }}
            className="border-orange-100 shadow-none"
          />
          {rescheduleFrom && rescheduleTo ? (
            <div className="flex flex-wrap gap-1">
              {SERVICE_DAY_PARTS.map((part) => {
                const disabled = !rescheduleSingleDay && part !== "FULL_DAY";
                const active =
                  (rescheduleSingleDay ? rescheduleDayPart : "FULL_DAY") ===
                  part;
                return (
                  <button
                    key={part}
                    type="button"
                    disabled={disabled}
                    onClick={() => setRescheduleDayPart(part)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 transition disabled:opacity-40",
                      active
                        ? "bg-orange-700 text-white ring-orange-800"
                        : "bg-white text-orange-950 ring-orange-200",
                    )}
                  >
                    {SERVICE_DAY_PART_LABELS[part]}
                  </button>
                );
              })}
            </div>
          ) : null}
          <Button
            type="button"
            size="sm"
            className="h-9 w-full rounded-xl bg-orange-600 text-[11px] font-bold hover:bg-orange-700"
            disabled={busy || !rescheduleIso}
            onClick={() => {
              if (!rescheduleIso) return;
              proposeReschedule.mutate(
                {
                  jobId: job.id,
                  proposedWindowFrom: rescheduleIso.from,
                  proposedWindowTo: rescheduleIso.to,
                },
                {
                  onSuccess: () => {
                    setRescheduleOpen(false);
                    setRescheduleFrom(null);
                    setRescheduleTo(null);
                  },
                },
              );
            }}
          >
            {proposeReschedule.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : null}
            ارسال پیشنهاد به کشاورز
          </Button>
        </div>
      ) : null}
    </article>
  );
};
