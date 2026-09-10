"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Ban,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Trash2,
  Wrench,
  X,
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  compareYmd,
  formatJalaliYmdShort,
  isoToJalaliYmd,
  jalaliDayEndExclusiveIso,
  jalaliDayStartIso,
  jalaliTodayStartIso,
  slotsTouchingYmd,
  type JalaliYmd,
} from "@/features/service-providers/components/service-calendar.utils";
import {
  useCreateAvailabilitySlot,
  useDeclareServiceOutage,
  useDeleteAvailabilitySlot,
  useMyServiceAvailabilitySlots,
  useMyServiceOutages,
  useResolveServiceOutage,
} from "@/features/service-providers/api/use-service-manage.api";
import { useServiceJobs } from "@/features/service-providers/api/use-service-jobs.api";
import { serviceJobDetailPath } from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_SLOT_STATUS_LABELS,
  type ServiceAvailabilitySlot,
} from "@/features/service-providers/types";
import { cn } from "@/lib/utils";

type RangeAction = "FREE" | "BLOCKED" | "BOOKED";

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

export const ServiceManageCalendarPanel = ({ enabled }: { enabled: boolean }) => {
  const slotsQuery = useMyServiceAvailabilitySlots(
    { from: jalaliTodayStartIso(), limit: 366 },
    enabled,
  );
  const outagesQuery = useMyServiceOutages(enabled);
  const providerJobsQuery = useServiceJobs("provider", { enabled });
  const createSlot = useCreateAvailabilitySlot();
  const deleteSlot = useDeleteAvailabilitySlot();
  const declareOutage = useDeclareServiceOutage();
  const resolveOutage = useResolveServiceOutage();

  const [selectedFrom, setSelectedFrom] = useState<JalaliYmd | null>(null);
  const [selectedTo, setSelectedTo] = useState<JalaliYmd | null>(null);
  const [outageReason, setOutageReason] = useState("");
  const [pendingAction, setPendingAction] = useState<RangeAction | null>(null);
  const [outageDialogOpen, setOutageDialogOpen] = useState(false);
  const [resolveTarget, setResolveTarget] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceAvailabilitySlot | null>(
    null,
  );

  const slots = slotsQuery.data ?? [];
  const outages = outagesQuery.data ?? [];
  const activeOutages = useMemo(
    () => outages.filter((o) => o.status === "ACTIVE"),
    [outages],
  );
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

  const delayedJobs = useMemo(
    () =>
      (providerJobsQuery.data ?? []).filter((job) => job.status === "DELAYED"),
    [providerJobsQuery.data],
  );

  const rangeLabel =
    selectedFrom && selectedTo
      ? `${formatJalaliYmdShort(selectedFrom)} تا ${formatJalaliYmdShort(selectedTo)}`
      : selectedFrom
        ? formatJalaliYmdShort(selectedFrom)
        : "";

  const impactedJobIds = useMemo(() => {
    if (!selectedFrom) return [];
    const to = selectedTo ?? selectedFrom;
    const from = new Date(jalaliDayStartIso(selectedFrom)).getTime();
    const end = new Date(jalaliDayEndExclusiveIso(to)).getTime();
    const ids = new Set<number>();
    for (const slot of slots) {
      if (slot.status !== "BOOKED" || slot.bookedByRequestId == null) continue;
      const start = new Date(slot.startsAt).getTime();
      const finish = new Date(slot.endsAt).getTime();
      if (start < end && finish > from) ids.add(slot.bookedByRequestId);
    }
    return [...ids];
  }, [selectedFrom, selectedTo, slots]);

  const clearSelection = () => {
    setSelectedFrom(null);
    setSelectedTo(null);
    setOutageReason("");
    setPendingAction(null);
  };

  const applyRange = (action: RangeAction) => {
    if (!selectedFrom) return;
    const to = selectedTo ?? selectedFrom;
    setPendingAction(action);
    createSlot.mutate(
      {
        startsAt: jalaliDayStartIso(selectedFrom),
        endsAt: jalaliDayEndExclusiveIso(to),
        status: action,
      },
      {
        onSuccess: () => clearSelection(),
        onSettled: () => setPendingAction(null),
      },
    );
  };

  const submitOutage = () => {
    if (!selectedFrom) return;
    const to = selectedTo ?? selectedFrom;
    declareOutage.mutate(
      {
        startsAt: jalaliDayStartIso(selectedFrom),
        endsAt: jalaliDayEndExclusiveIso(to),
        reason: outageReason.trim() || undefined,
      },
      {
        onSuccess: () => {
          setOutageDialogOpen(false);
          clearSelection();
        },
      },
    );
  };

  const busy =
    createSlot.isPending ||
    declareOutage.isPending ||
    deleteSlot.isPending ||
    resolveOutage.isPending;

  if (slotsQuery.isLoading || outagesQuery.isLoading) {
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
          روز یا بازه را از تقویم انتخاب کنید، بعد آزاد، کار دستی، مسدود یا عدم
          دسترسی ثبت کنید. این تقویم خصوصی است — کشاورز آن را نمی‌بیند.
        </p>
      </div>

      <ServiceAvailabilityCalendar
        mode="owner-edit"
        slots={slots}
        outages={activeOutages}
        showStatusLabels
        className="border-black/[0.04] shadow-none"
        selectedFrom={selectedFrom}
        selectedTo={selectedTo}
        onRangeChange={(from, to) => {
          setSelectedFrom(from);
          setSelectedTo(to);
        }}
      />

      {selectedFrom ? (
        <div className="sticky bottom-3 z-20 space-y-3 rounded-2xl bg-white p-3.5 shadow-[0_8px_28px_rgba(15,40,20,0.12)] ring-1 ring-black/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-bold text-foreground">
              {selectedTo && compareYmd(selectedFrom, selectedTo) !== 0
                ? `بازه: ${rangeLabel}`
                : rangeLabel}
            </p>
            <button
              type="button"
              onClick={clearSelection}
              className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
              aria-label="انصراف"
            >
              <X className="size-4" />
            </button>
          </div>

          {impactedJobIds.length > 0 ? (
            <p className="rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] leading-5 text-amber-900 ring-1 ring-amber-200/80">
              {impactedJobIds.length.toLocaleString("fa-IR")} کار پذیرفته‌شده در
              این بازه دارید.
            </p>
          ) : null}

          {selectedDayJobs.length > 0 ? (
            <div className="space-y-1.5 rounded-xl bg-sky-50/90 px-2.5 py-2 ring-1 ring-sky-200/80">
              <p className="text-[11px] font-extrabold text-sky-950">
                کارهای {formatJalaliYmdShort(selectedFrom)} (
                {selectedDayJobs.length.toLocaleString("fa-IR")})
              </p>
              {selectedDayJobs.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="font-bold text-sky-900">
                    {isManualBooked(slot)
                      ? "کار دستی"
                      : formatDaysOnly(slot.startsAt, slot.endsAt) || "کار"}
                  </span>
                  {slot.bookedByRequestId != null ? (
                    <Link
                      href={serviceJobDetailPath(slot.bookedByRequestId)}
                      className="shrink-0 font-bold text-sky-700"
                    >
                      جزئیات
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl border-emerald-200 bg-emerald-50 text-[12px] font-bold text-emerald-900"
              disabled={busy}
              onClick={() => applyRange("FREE")}
            >
              {pendingAction === "FREE" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              آزاد
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl border-sky-200 bg-sky-50 text-[12px] font-bold text-sky-950"
              disabled={busy}
              onClick={() => applyRange("BOOKED")}
            >
              {pendingAction === "BOOKED" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Briefcase className="size-3.5" />
              )}
              ثبت کار
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl text-[12px] font-bold"
              disabled={busy}
              onClick={() => applyRange("BLOCKED")}
            >
              {pendingAction === "BLOCKED" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Ban className="size-3.5" />
              )}
              مسدود
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl border-rose-200 bg-rose-50 text-[12px] font-bold text-rose-900"
              disabled={busy}
              onClick={() => setOutageDialogOpen(true)}
            >
              <Wrench className="size-3.5" />
              عدم دسترسی
            </Button>
          </div>
        </div>
      ) : null}

      {delayedJobs.length > 0 ? (
        <section className="space-y-2 rounded-2xl bg-orange-50/80 p-3.5 ring-1 ring-orange-200/80">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
              <CalendarClock className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-extrabold text-orange-950">
                {delayedJobs.length.toLocaleString("fa-IR")} کار منتظر روز جدید
              </p>
              <p className="mt-0.5 text-[11px] leading-5 text-orange-900/80">
                برای هر کار یک بازه جایگزین بفرستید تا کشاورز تأیید کند.
              </p>
            </div>
          </div>
          <div className="space-y-1.5">
            {delayedJobs.map((job) => {
              const proposed = formatDaysOnly(
                job.proposedRescheduleFrom,
                job.proposedRescheduleTo,
              );
              return (
                <Link
                  key={job.id}
                  href={serviceJobDetailPath(job.id)}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5 ring-1 ring-orange-100"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-bold text-slate-900">
                      {job.title}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 block truncate text-[11px]",
                        proposed ? "text-emerald-700" : "text-orange-700",
                      )}
                    >
                      {proposed
                        ? `پیشنهاد شما: ${proposed} — منتظر تأیید کشاورز`
                        : "هنوز بازه‌ای پیشنهاد نکرده‌اید"}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-orange-700">
                    {proposed ? "ویرایش" : "پیشنهاد"}
                    <ArrowRight className="size-3.5 rotate-180" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {activeOutages.length > 0 ? (
        <section className="space-y-2">
          <h3 className="px-0.5 text-[12px] font-bold text-muted-foreground">
            عدم دسترسی فعال ({activeOutages.length.toLocaleString("fa-IR")})
          </h3>
          {activeOutages.map((outage) => (
            <div
              key={outage.id}
              className="flex items-start justify-between gap-2 rounded-2xl bg-rose-50/80 px-3.5 py-3 ring-1 ring-rose-200/70"
            >
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-rose-900">
                  {formatDaysOnly(outage.startsAt, outage.endsAt)}
                </p>
                <p className="mt-0.5 text-[11px] leading-5 text-rose-800/80">
                  {outage.reason || "دستگاه در دسترس نیست"}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="shrink-0 rounded-xl bg-white text-[11px] font-bold"
                disabled={busy}
                onClick={() => setResolveTarget(outage.id)}
              >
                آماده شد
              </Button>
            </div>
          ))}
        </section>
      ) : null}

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
        open={outageDialogOpen}
        onOpenChange={(open) => {
          if (!open && !declareOutage.isPending) setOutageDialogOpen(false);
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base">اعلام عدم دسترسی</DialogTitle>
            <DialogDescription className="text-xs leading-6">
              {rangeLabel} به‌عنوان «در دسترس نیست» ثبت می‌شود.
              {impactedJobIds.length > 0
                ? ` ${impactedJobIds.length.toLocaleString("fa-IR")} کار پذیرفته‌شده به تأخیر می‌افتد.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="علت (اختیاری) — مثلاً تعمیر موتور"
            value={outageReason}
            onChange={(e) => setOutageReason(e.target.value)}
            className="h-11 rounded-xl"
            disabled={declareOutage.isPending}
          />
          <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={declareOutage.isPending}
              onClick={() => setOutageDialogOpen(false)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-xl"
              disabled={declareOutage.isPending}
              onClick={submitOutage}
            >
              {declareOutage.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              ثبت عدم دسترسی
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={resolveTarget != null}
        onOpenChange={(open) => {
          if (!open && !resolveOutage.isPending) setResolveTarget(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base">دستگاه آماده شد؟</DialogTitle>
            <DialogDescription className="text-xs leading-6">
              محدودیت این بازه برداشته می‌شود و می‌توانید دوباره آن روزها را آزاد
              کنید.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={resolveOutage.isPending}
              onClick={() => setResolveTarget(null)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700"
              disabled={resolveOutage.isPending}
              onClick={() => {
                if (resolveTarget == null) return;
                resolveOutage.mutate(resolveTarget, {
                  onSuccess: () => setResolveTarget(null),
                });
              }}
            >
              {resolveOutage.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              بله، آماده است
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open && !deleteSlot.isPending) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base">حذف این بازه؟</DialogTitle>
            <DialogDescription className="text-xs leading-6">
              {deleteTarget
                ? formatDaysOnly(deleteTarget.startsAt, deleteTarget.endsAt)
                : ""}{" "}
              از تقویم شما حذف می‌شود.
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
              بله، حذف شود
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

  const statusLabel = isManualBooked(slot)
    ? "کار دستی"
    : (SERVICE_SLOT_STATUS_LABELS[slot.status] ?? slot.status);

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5",
        tone,
      )}
    >
      <div className="min-w-0">
        <p className="text-[12px] font-bold">{statusLabel}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {formatDaysOnly(slot.startsAt, slot.endsAt)}
        </p>
      </div>
      {canDelete ? (
        <button
          type="button"
          disabled={deleting}
          onClick={onDelete}
          className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
          aria-label="حذف بازه"
        >
          {deleting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Trash2 className="size-4" />
          )}
        </button>
      ) : null}
    </div>
  );
};
