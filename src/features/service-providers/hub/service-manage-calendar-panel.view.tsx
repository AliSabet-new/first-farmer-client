"use client";

import { useMemo, useState } from "react";
import { Ban, CheckCircle2, Loader2, Trash2, Wrench, X } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  compareYmd,
  formatJalaliYmdShort,
  jalaliDayEndExclusiveIso,
  jalaliDayStartIso,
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
import {
  SERVICE_OUTAGE_STATUS_LABELS,
  SERVICE_SLOT_STATUS_LABELS,
  formatServiceWindow,
  type ServiceAvailabilitySlot,
} from "@/features/service-providers/types";
import { cn } from "@/lib/utils";

type RangeAction = "FREE" | "BLOCKED" | "OUTAGE";

export const ServiceManageCalendarPanel = ({ enabled }: { enabled: boolean }) => {
  const slotsQuery = useMyServiceAvailabilitySlots(undefined, enabled);
  const outagesQuery = useMyServiceOutages(enabled);
  const createSlot = useCreateAvailabilitySlot();
  const deleteSlot = useDeleteAvailabilitySlot();
  const declareOutage = useDeclareServiceOutage();
  const resolveOutage = useResolveServiceOutage();

  const [selectedFrom, setSelectedFrom] = useState<JalaliYmd | null>(null);
  const [selectedTo, setSelectedTo] = useState<JalaliYmd | null>(null);
  const [outageReason, setOutageReason] = useState("");
  const [pendingAction, setPendingAction] = useState<RangeAction | null>(null);

  const slots = slotsQuery.data ?? [];
  const outages = outagesQuery.data ?? [];
  const activeOutages = useMemo(
    () => outages.filter((o) => o.status === "ACTIVE"),
    [outages],
  );
  const freeSlots = useMemo(
    () => slots.filter((slot) => slot.status === "FREE"),
    [slots],
  );
  const jobSlots = useMemo(
    () =>
      slots.filter(
        (slot) => slot.status === "BOOKED" || slot.status === "HELD",
      ),
    [slots],
  );
  const blockedSlots = useMemo(
    () => slots.filter((slot) => slot.status === "BLOCKED"),
    [slots],
  );

  const rangeLabel =
    selectedFrom && selectedTo
      ? `${formatJalaliYmdShort(selectedFrom)} تا ${formatJalaliYmdShort(selectedTo)}`
      : selectedFrom
        ? formatJalaliYmdShort(selectedFrom)
        : "";

  const clearSelection = () => {
    setSelectedFrom(null);
    setSelectedTo(null);
    setOutageReason("");
    setPendingAction(null);
  };

  const applyRange = (action: RangeAction) => {
    if (!selectedFrom) return;
    const to = selectedTo ?? selectedFrom;
    const startsAt = jalaliDayStartIso(selectedFrom);
    const endsAt = jalaliDayEndExclusiveIso(to);

    if (action === "OUTAGE") {
      setPendingAction("OUTAGE");
      declareOutage.mutate(
        {
          startsAt,
          endsAt,
          reason: outageReason.trim() || undefined,
        },
        {
          onSuccess: () => clearSelection(),
          onSettled: () => setPendingAction(null),
        },
      );
      return;
    }

    setPendingAction(action);
    createSlot.mutate(
      {
        startsAt,
        endsAt,
        status: action,
      },
      {
        onSuccess: () => clearSelection(),
        onSettled: () => setPendingAction(null),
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
    <div className="space-y-3">
      <p className="px-0.5 text-[12px] leading-6 text-muted-foreground">
        یک روز را بزنید. روز دوم را بزنید تا بازه شود. بعد آزاد، مسدود یا خرابی.
        روزهای آزاد مثل روزهای خالی دیده می‌شوند — برای پیشنهاد قیمت باید «آزاد»
        را بزنید.
      </p>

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
        <div className="sticky bottom-3 z-20 space-y-2 rounded-2xl bg-white p-3 shadow-[0_8px_28px_rgba(15,40,20,0.12)] ring-1 ring-black/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-bold">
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
          <div className="grid grid-cols-3 gap-1.5">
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
              onClick={() => applyRange("OUTAGE")}
            >
              {pendingAction === "OUTAGE" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Wrench className="size-3.5" />
              )}
              خرابی
            </Button>
          </div>
          <Input
            placeholder="علت خرابی (اختیاری)"
            value={outageReason}
            onChange={(e) => setOutageReason(e.target.value)}
            className="h-10 rounded-xl"
            disabled={busy}
          />
        </div>
      ) : null}

      {activeOutages.length > 0 ? (
        <section className="space-y-2">
          <h3 className="px-0.5 text-[12px] font-bold text-muted-foreground">
            خرابی‌های فعال ({activeOutages.length.toLocaleString("fa-IR")})
          </h3>
          {activeOutages.map((outage) => (
            <div
              key={outage.id}
              className="flex items-start justify-between gap-2 rounded-2xl bg-rose-50/80 px-3.5 py-3 ring-1 ring-rose-200/70"
            >
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-rose-900">
                  {SERVICE_OUTAGE_STATUS_LABELS[outage.status] ?? outage.status}
                </p>
                <p className="mt-0.5 text-[11px] text-rose-800/80">
                  {formatServiceWindow(outage.startsAt, outage.endsAt)}
                </p>
                {outage.reason ? (
                  <p className="mt-1 text-[11px] text-rose-800/80">
                    {outage.reason}
                  </p>
                ) : null}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl"
                disabled={resolveOutage.isPending}
                onClick={() => {
                  if (!window.confirm("این اعلام خرابی بسته شود؟")) return;
                  resolveOutage.mutate(outage.id);
                }}
              >
                {resolveOutage.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  "بستن"
                )}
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
            {(freeSlots.length + blockedSlots.length + jobSlots.length).toLocaleString(
              "fa-IR",
            )}
            )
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
                  onDelete={() => {
                    if (!window.confirm("این بازه حذف شود؟")) return;
                    deleteSlot.mutate(slot.id);
                  }}
                />
              ))
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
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
  const canDelete = slot.status === "FREE" || slot.status === "BLOCKED";
  const tone =
    slot.status === "BOOKED" || slot.status === "HELD"
      ? "border-sky-200/80 bg-sky-50/70"
      : slot.status === "BLOCKED"
        ? "border-rose-200/80 bg-rose-50/70"
        : "border-black/[0.04] bg-background";

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5",
        tone,
      )}
    >
      <div className="min-w-0">
        <p className="text-[12px] font-bold">
          {SERVICE_SLOT_STATUS_LABELS[slot.status] ?? slot.status}
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {formatServiceWindow(slot.startsAt, slot.endsAt)}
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
