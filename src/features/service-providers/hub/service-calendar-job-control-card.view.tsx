"use client";

import Link from "next/link";
import { useState } from "react";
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
import { formatSlotWindowDetail } from "@/features/service-providers/components/service-calendar.utils";
import { usePatchServiceJobStatus } from "@/features/service-providers/api/use-service-jobs.api";
import { serviceJobDetailPath } from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_REQUEST_STATUS_LABELS,
  type ServiceAvailabilitySlot,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";
import { cn } from "@/lib/utils";

const parseCoord = (value?: string | number | null) => {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
};

const statusTone = (status: string) => {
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
  /** Full window label including day-part / clock. */
  windowLabel?: string | null;
  /** Short day-part chip e.g. صبح / بعدازظهر. */
  slotPartLabel?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
};

export const jobFromSlot = (
  slot: ServiceAvailabilitySlot,
): CalendarJobControlModel | null => {
  if (slot.bookedByRequestId == null) return null;
  const job = slot.job;
  const detail = formatSlotWindowDetail(slot.startsAt, slot.endsAt);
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
    windowLabel: detail.label,
    slotPartLabel: detail.shortLabel,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
  };
};

type ServiceCalendarJobControlCardProps = {
  job: CalendarJobControlModel;
  /** @deprecated unused — kept for call-site compatibility */
  slots?: ServiceAvailabilitySlot[];
  compact?: boolean;
  /** Day-modal: cancel with reason only. */
  simple?: boolean;
  className?: string;
};

export const ServiceCalendarJobControlCard = ({
  job,
  compact = false,
  simple = false,
  className,
}: ServiceCalendarJobControlCardProps) => {
  const patchStatus = usePatchServiceJobStatus();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const status = job.status as ServiceRequestStatus | string;
  const canStart = !simple && status === "ACCEPTED";
  const canComplete = !simple && status === "IN_PROGRESS";
  /** Both sides may cancel only before «شروع کار» (ACCEPTED). After IN_PROGRESS, not cancelable. */
  const canCancel = status === "ACCEPTED" || status === "DELAYED";
  const cancelReady = cancelReason.trim().length >= 10;

  const isLive =
    job.category != null &&
    isServiceCategoryPhase0(job.category) &&
    SERVICE_CATEGORY_CONFIG[job.category].locationPolicy === "LIVE";
  const hasJobPin =
    parseCoord(job.jobLatitude) != null && parseCoord(job.jobLongitude) != null;
  const startBlocked = canStart && isLive && !hasJobPin;

  const chatHref = job.conversationPublicId
    ? `/chats/${job.conversationPublicId}`
    : null;
  const busy = patchStatus.isPending;
  const statusLabel =
    SERVICE_REQUEST_STATUS_LABELS[status as ServiceRequestStatus] ?? status;
  const categoryLabel =
    job.category != null && isServiceCategoryPhase0(job.category)
      ? SERVICE_CATEGORY_CONFIG[job.category].shortLabelFa
      : null;
  const jobCode = `#SVC-${job.id.toLocaleString("fa-IR")}`;

  return (
    <article
      className={cn(
        "rounded-xl border bg-white p-3 shadow-sm",
        status === "IN_PROGRESS"
          ? "border-emerald-200"
          : "border-slate-200/80",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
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
            {categoryLabel ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                {categoryLabel}
              </span>
            ) : null}
            <span className="text-[10px] font-medium text-slate-400">
              {jobCode}
            </span>
          </div>

          {job.windowLabel || job.slotPartLabel ? (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/80 px-2.5 py-1.5">
              <CalendarClock className="size-3.5 shrink-0 text-amber-700" />
              {job.slotPartLabel ? (
                <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  {job.slotPartLabel}
                </span>
              ) : null}
              <span className="text-[11px] font-bold leading-4 text-amber-950">
                {job.windowLabel}
              </span>
            </div>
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

      {!cancelOpen ? (
        <div
          className={cn(
            "mt-2.5 grid gap-1.5",
            simple
              ? "grid-cols-1"
              : compact
                ? "grid-cols-2"
                : "grid-cols-2 sm:grid-cols-3",
          )}
        >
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
              }}
            >
              <X className="size-3.5" />
              لغو با دلیل
            </Button>
          ) : null}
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
          {!simple && chatHref ? (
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

      {startBlocked && !cancelOpen ? (
        <p className="mt-2 text-[10px] leading-4 text-amber-800">
          شروع کار روی نقشه نیاز به پین محل دارد — از صفحه جزئیات پیگیری کنید.
        </p>
      ) : null}

      {status === "IN_PROGRESS" && !cancelOpen ? (
        <p className="mt-2 text-[10px] leading-4 text-slate-500">
          پس از شروع کار، لغو ممکن نیست.
        </p>
      ) : null}

      {cancelOpen ? (
        <div className="mt-2.5 space-y-2 rounded-xl border border-rose-100 bg-rose-50/70 p-2.5">
          <p className="text-[11px] leading-5 text-rose-900">
            با لغو، زمان برنامه‌ریزی‌شده آزاد می‌شود و صاحب درخواست (کشاورز)
            مطلع می‌شود.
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
    </article>
  );
};
