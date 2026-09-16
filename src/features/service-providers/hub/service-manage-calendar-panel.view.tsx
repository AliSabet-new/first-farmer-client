"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  compareYmd,
  formatJalaliYmdShort,
  formatSlotWindowDetail,
  isoToJalaliYmd,
  jalaliTodayStartIso,
  slotsTouchingYmd,
  type JalaliYmd,
} from "@/features/service-providers/components/service-calendar.utils";
import {
  useDeleteAvailabilitySlot,
  useMyServiceAvailabilitySlots,
} from "@/features/service-providers/api/use-service-manage.api";
import {
  ServiceCalendarJobControlCard,
  jobFromSlot,
  type CalendarJobControlModel,
} from "@/features/service-providers/hub/service-calendar-job-control-card.view";
import {
  SERVICE_SLOT_STATUS_LABELS,
  type ServiceAvailabilitySlot,
} from "@/features/service-providers/types";
import { cn } from "@/lib/utils";

/** Date-only labels — no clock times on the private work calendar. */
const formatDaysOnly = (from?: string | null, to?: string | null) => {
  const a = from ? isoToJalaliYmd(from) : null;
  let b = to ? isoToJalaliYmd(to) : null;
  if (!a && !b) return null;
  // Exclusive end midnight → last included day.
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

const isManualBooked = (slot: ServiceAvailabilitySlot) =>
  slot.status === "BOOKED" && slot.bookedByRequestId == null;

const AGENDA_HORIZON_MS = 14 * 86400000;
const ACTIVE_CALENDAR_STATUSES = new Set(["ACCEPTED", "IN_PROGRESS"]);

export const ServiceManageCalendarPanel = ({ enabled }: { enabled: boolean }) => {
  const slotsQuery = useMyServiceAvailabilitySlots(
    { from: jalaliTodayStartIso(), limit: 366 },
    enabled,
  );
  const deleteSlot = useDeleteAvailabilitySlot();

  const [selectedFrom, setSelectedFrom] = useState<JalaliYmd | null>(null);
  const [selectedTo, setSelectedTo] = useState<JalaliYmd | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceAvailabilitySlot | null>(
    null,
  );

  const slots = slotsQuery.data ?? [];
  const editableSlots = useMemo(
    () =>
      slots.filter(
        (slot) =>
          slot.status === "FREE" ||
          slot.status === "BLOCKED" ||
          isManualBooked(slot),
      ),
    [slots],
  );
  const jobSlots = useMemo(
    () =>
      slots.filter(
        (slot) =>
          (slot.status === "BOOKED" && slot.bookedByRequestId != null) ||
          slot.status === "HELD",
      ),
    [slots],
  );
  const selectedDayJobs = useMemo(() => {
    if (!selectedFrom) return [];
    return slotsTouchingYmd(selectedFrom, [
      ...jobSlots,
      ...slots.filter(isManualBooked),
    ]);
  }, [selectedFrom, jobSlots, slots]);

  const selectedDayMarketplaceJobs = useMemo(() => {
    const seen = new Set<number>();
    const jobs: CalendarJobControlModel[] = [];
    for (const slot of selectedDayJobs) {
      const job = jobFromSlot(slot);
      if (!job || seen.has(job.id)) continue;
      seen.add(job.id);
      jobs.push(job);
    }
    return jobs;
  }, [selectedDayJobs]);

  const selectedDayManual = useMemo(
    () => selectedDayJobs.filter(isManualBooked),
    [selectedDayJobs],
  );

  const agendaJobs = useMemo(() => {
    const now = Date.now();
    const horizon = now + AGENDA_HORIZON_MS;
    const byId = new Map<number, CalendarJobControlModel>();

    for (const slot of jobSlots) {
      const job = jobFromSlot(slot);
      if (!job) continue;
      if (!ACTIVE_CALENDAR_STATUSES.has(job.status)) continue;
      const start = new Date(slot.startsAt).getTime();
      const end = new Date(slot.endsAt).getTime();
      if (end < now - 86400000) continue;
      if (start > horizon) continue;
      if (!byId.has(job.id)) byId.set(job.id, job);
    }

    return [...byId.values()].sort((a, b) => {
      const rank = (s: string) => (s === "IN_PROGRESS" ? 0 : 1);
      const d = rank(a.status) - rank(b.status);
      if (d !== 0) return d;
      return (a.startsAt ?? "").localeCompare(b.startsAt ?? "");
    });
  }, [jobSlots]);

  const rangeLabel = useMemo(() => {
    if (!selectedFrom) return null;
    const to = selectedTo ?? selectedFrom;
    return compareYmd(selectedFrom, to) === 0
      ? formatJalaliYmdShort(selectedFrom)
      : `${formatJalaliYmdShort(selectedFrom)} تا ${formatJalaliYmdShort(to)}`;
  }, [selectedFrom, selectedTo]);

  const clearSelection = () => {
    setSelectedFrom(null);
    setSelectedTo(null);
  };

  const busy = deleteSlot.isPending;

  if (slotsQuery.isLoading) {
    return <Skeleton className="h-72 w-full rounded-3xl" />;
  }

  if (slotsQuery.isError) {
    return (
      <div className="rounded-2xl bg-rose-50 px-4 py-6 text-center text-[13px] text-rose-800 ring-1 ring-rose-200">
        بارگذاری تقویم ناموفق بود. صفحه را تازه کنید.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-[14px] font-bold text-foreground">برنامه کاری</h3>
        <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
          روز را انتخاب کنید تا کارهای آن روز را ببینید. برای انصراف از کار، لغو
          با دلیل کافی است.
        </p>
      </div>

      <ServiceAvailabilityCalendar
        mode="owner-edit"
        slots={slots}
        showStatusLabels
        className="border-black/[0.04] shadow-none"
        selectedFrom={selectedFrom}
        selectedTo={selectedTo}
        onRangeChange={(from, to) => {
          setSelectedFrom(from);
          setSelectedTo(to);
        }}
      />

      <Dialog
        open={selectedFrom != null}
        onOpenChange={(open) => {
          if (!open && !busy && deleteTarget == null) {
            clearSelection();
          }
        }}
      >
        <DialogContent
          className="flex max-h-[85dvh] max-w-md flex-col gap-0 overflow-hidden rounded-3xl p-0"
          dir="rtl"
        >
          <DialogHeader className="shrink-0 space-y-1 border-b border-slate-100 px-4 py-3.5 text-right">
            <DialogTitle className="text-[15px] font-extrabold text-slate-900">
              مدیریت روز انتخاب‌شده
            </DialogTitle>
            <DialogDescription className="text-[13px] font-bold text-emerald-800">
              {selectedFrom &&
              selectedTo &&
              compareYmd(selectedFrom, selectedTo) !== 0
                ? `بازه: ${rangeLabel}`
                : rangeLabel || "—"}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {selectedDayMarketplaceJobs.length > 0 ||
            selectedDayManual.length > 0 ? (
              <div className="space-y-2">
                {selectedDayMarketplaceJobs.map((job) => (
                  <ServiceCalendarJobControlCard
                    key={job.id}
                    job={job}
                    slots={slots}
                    compact
                    simple
                  />
                ))}
                {selectedDayManual.map((slot) => {
                  const detail = formatSlotWindowDetail(
                    slot.startsAt,
                    slot.endsAt,
                  );
                  return (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/80 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-[12px] font-extrabold text-sky-950">
                          کار دستی
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {detail.shortLabel ? (
                            <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                              {detail.shortLabel}
                            </span>
                          ) : null}
                          <span className="text-[11px] font-bold text-sky-900/80">
                            {detail.label ??
                              formatDaysOnly(slot.startsAt, slot.endsAt)}
                          </span>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-9 shrink-0 rounded-xl border-emerald-200 bg-white text-[11px] font-bold text-emerald-800"
                        disabled={busy}
                        onClick={() => setDeleteTarget(slot)}
                      >
                        <Sparkles className="size-3.5" />
                        آزاد کردن
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-2xl border border-slate-100 bg-slate-50 px-3 py-8 text-center text-[12px] leading-5 text-slate-600">
                کاری در این روز نیست.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <section className="space-y-2">
        <div className="flex items-center gap-2 px-0.5">
          <CalendarDays className="size-4 text-emerald-700" />
          <h3 className="text-[13px] font-extrabold text-slate-900">
            امروز و نزدیک
          </h3>
          {agendaJobs.length > 0 ? (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              {agendaJobs.length.toLocaleString("fa-IR")}
            </span>
          ) : null}
        </div>
        {agendaJobs.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 px-4 py-5 text-center text-[12px] leading-6 text-muted-foreground ring-1 ring-black/[0.04]">
            کار فعالی روی تقویم نیست. از تب درخواست‌ها پیشنهادها را ببینید یا
            منتظر پذیرش کار بمانید.
          </div>
        ) : (
          <div className="space-y-2">
            {agendaJobs.map((job) => (
              <ServiceCalendarJobControlCard
                key={`agenda-${job.id}`}
                job={job}
                slots={slots}
              />
            ))}
          </div>
        )}
      </section>

      <Accordion
        type="single"
        collapsible
        className="rounded-2xl bg-white/80 px-3 ring-1 ring-black/[0.04]"
      >
        <AccordionItem value="slots" className="border-0">
          <AccordionTrigger className="py-3 text-[13px] font-bold hover:no-underline">
            همه بازه‌ها (
            {(editableSlots.length + jobSlots.length).toLocaleString("fa-IR")})
          </AccordionTrigger>
          <AccordionContent className="space-y-2 pb-3">
            {slots.length === 0 ? (
              <p className="py-4 text-center text-[12px] text-muted-foreground">
                هنوز بازه‌ای ثبت نشده
              </p>
            ) : (
              slots.map((slot) => (
                <SlotRow
                  key={slot.id}
                  slot={slot}
                  deleting={deleteSlot.isPending}
                  onDelete={() => setDeleteTarget(slot)}
                />
              ))
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Dialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open && !deleteSlot.isPending) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base">آزاد کردن این بازه؟</DialogTitle>
            <DialogDescription className="text-xs leading-6">
              {deleteTarget
                ? formatDaysOnly(deleteTarget.startsAt, deleteTarget.endsAt)
                : ""}{" "}
              {deleteTarget && isManualBooked(deleteTarget)
                ? "از کار دستی خارج می‌شود و ظرفیت دوباره آزاد می‌شود."
                : "از تقویم شما حذف می‌شود."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={deleteSlot.isPending}
              onClick={() => setDeleteTarget(null)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-xl"
              disabled={deleteSlot.isPending}
              onClick={() => {
                if (!deleteTarget) return;
                deleteSlot.mutate(deleteTarget.id, {
                  onSuccess: () => setDeleteTarget(null),
                });
              }}
            >
              {deleteSlot.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              بله، آزاد شود
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const SlotRow = ({
  slot,
  deleting,
  onDelete,
}: {
  slot: ServiceAvailabilitySlot;
  deleting: boolean;
  onDelete: () => void;
}) => {
  const canDelete =
    slot.status === "FREE" ||
    slot.status === "BLOCKED" ||
    isManualBooked(slot);
  const tone =
    slot.status === "BOOKED" || slot.status === "HELD"
      ? "border-sky-200/80 bg-sky-50/70"
      : slot.status === "BLOCKED"
        ? "border-rose-200/80 bg-rose-50/70"
        : "border-black/[0.04] bg-background";

  const detail = formatSlotWindowDetail(slot.startsAt, slot.endsAt);
  const statusLabel = isManualBooked(slot)
    ? "کار دستی"
    : slot.job?.title
      ? slot.job.title
      : (SERVICE_SLOT_STATUS_LABELS[slot.status] ?? slot.status);

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5",
        tone,
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-[12px] font-bold">{statusLabel}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {detail.label ?? formatDaysOnly(slot.startsAt, slot.endsAt)}
        </p>
      </div>
      {canDelete ? (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-8 shrink-0 text-rose-700"
          disabled={deleting}
          onClick={onDelete}
          aria-label="حذف بازه"
        >
          <Trash2 className="size-3.5" />
        </Button>
      ) : null}
    </div>
  );
};
