"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  GREENHOUSE_PLANT_KIND_LABELS,
  GREENHOUSE_STAGE_LABELS,
  GREENHOUSE_SUBSTRATE_LABELS,
  greenhouseSubstrateOptions,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import {
  useCreateGreenhouseCapacity,
  useCreateGreenhouseInventory,
  useDeleteGreenhouseCapacity,
  useDeleteGreenhouseInventory,
  useGreenhouseCapacity,
  useGreenhouseInventory,
  useUpdateGreenhouseCapacity,
  useUpdateGreenhouseInventory,
  type GreenhouseCapacityRow,
  type GreenhouseInventoryRow,
} from "@/features/service-providers/api/use-greenhouse-ledger.api";

const selectClass = "h-9 w-full rounded-xl bg-white px-2 text-[12px] ring-1 ring-[#e5eae6]";

const toDateInput = (value: string | null | undefined) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const emptyInventoryForm = () => ({
  crop: "",
  variety: "",
  plantKind: "SEEDLING" as "SEEDLING" | "SAPLING" | "POTTED_PLANT",
  supplyMode: "STOCK" as "STOCK" | "SEED_TO_SEEDLING",
  stage: "READY_FOR_TRANSPLANT" as "SEEDLING" | "READY_FOR_TRANSPLANT",
  unit: "PLANT" as "TRAY" | "PLANT" | "POT",
  cellsPerTray: "",
  containerLabel: "",
  minOrderQty: "",
  substrate: "" as "" | keyof typeof GREENHOUSE_SUBSTRATE_LABELS,
  quantity: "",
  priceAmount: "",
  readyFrom: "",
  notes: "",
  visibility: "PUBLIC" as "PUBLIC" | "HIDDEN",
  listingStatus: "ACTIVE" as "ACTIVE" | "DEPLETED" | "WITHDRAWN",
});

const emptyCapacityForm = () => ({
  intent: "RENT_SPACE" as "RESERVE_CAPACITY" | "RENT_SPACE",
  crop: "",
  variety: "",
  unit: "M2",
  totalAmount: "",
  windowFrom: "",
  windowTo: "",
  notes: "",
  visibility: "PUBLIC" as "PUBLIC" | "HIDDEN",
  status: "OPEN" as "OPEN" | "CLOSED",
});

const inventoryBody = (form: ReturnType<typeof emptyInventoryForm>) => {
  const quantity = Number(form.quantity);
  const priceRaw = form.priceAmount.trim();
  const minRaw = form.minOrderQty.trim();
  const cellsRaw = form.cellsPerTray.trim();
  return {
    crop: form.crop.trim(),
    variety: form.variety.trim() || null,
    plantKind: form.plantKind,
    supplyMode: form.supplyMode,
    stage: form.stage,
    unit: form.unit,
    cellsPerTray:
      form.unit === "TRAY" && cellsRaw ? Number(cellsRaw) : null,
    containerLabel: form.containerLabel.trim() || null,
    minOrderQty: minRaw ? Number(minRaw) : null,
    substrate: form.substrate || null,
    quantity: Number.isFinite(quantity) ? quantity : 0,
    priceAmount: priceRaw ? Number(priceRaw) : null,
    readyFrom: form.readyFrom ? new Date(`${form.readyFrom}T00:00:00`) : null,
    notes: form.notes.trim() || null,
    visibility: form.visibility,
    listingStatus: form.listingStatus,
  };
};

const capacityBody = (form: ReturnType<typeof emptyCapacityForm>) => {
  const totalAmount = Number(form.totalAmount);
  return {
    intent: form.intent,
    crop: form.intent === "RESERVE_CAPACITY" ? form.crop.trim() || null : form.crop.trim() || null,
    variety: form.variety.trim() || null,
    unit: form.intent === "RENT_SPACE" ? "M2" : form.unit,
    totalAmount: Number.isFinite(totalAmount) ? totalAmount : 0,
    windowFrom: form.windowFrom ? new Date(`${form.windowFrom}T00:00:00`) : null,
    windowTo: form.windowTo ? new Date(`${form.windowTo}T23:59:59`) : null,
    notes: form.notes.trim() || null,
    visibility: form.visibility,
    status: form.status,
  };
};

export const GreenhouseLedgerPanel = () => {
  const inventory = useGreenhouseInventory();
  const capacity = useGreenhouseCapacity();
  const createInventory = useCreateGreenhouseInventory();
  const updateInventory = useUpdateGreenhouseInventory();
  const deleteInventory = useDeleteGreenhouseInventory();
  const createCapacity = useCreateGreenhouseCapacity();
  const updateCapacity = useUpdateGreenhouseCapacity();
  const deleteCapacity = useDeleteGreenhouseCapacity();

  const [editingInventoryId, setEditingInventoryId] = useState<number | null>(null);
  const [invForm, setInvForm] = useState(emptyInventoryForm);
  const [editingCapacityId, setEditingCapacityId] = useState<number | null>(null);
  const [capForm, setCapForm] = useState(emptyCapacityForm);

  const loadInventory = (item: GreenhouseInventoryRow) => {
    setEditingInventoryId(item.id);
    setInvForm({
      crop: item.crop,
      variety: item.variety ?? "",
      plantKind: (item.plantKind as typeof invForm.plantKind) || "SEEDLING",
      supplyMode: item.supplyMode === "SEED_TO_SEEDLING" ? "SEED_TO_SEEDLING" : "STOCK",
      stage: item.stage === "SEEDLING" ? "SEEDLING" : "READY_FOR_TRANSPLANT",
      unit: item.unit === "TRAY" || item.unit === "POT" ? item.unit : "PLANT",
      cellsPerTray: item.cellsPerTray != null ? String(item.cellsPerTray) : "",
      containerLabel: item.containerLabel ?? "",
      minOrderQty: item.minOrderQty != null ? String(item.minOrderQty) : "",
      substrate: (item.substrate as typeof invForm.substrate) || "",
      quantity: String(item.quantity),
      priceAmount: item.priceAmount != null ? String(item.priceAmount) : "",
      readyFrom: toDateInput(item.readyFrom),
      notes: item.notes ?? "",
      visibility: item.visibility === "HIDDEN" ? "HIDDEN" : "PUBLIC",
      listingStatus:
        item.listingStatus === "DEPLETED" || item.listingStatus === "WITHDRAWN"
          ? item.listingStatus
          : "ACTIVE",
    });
  };

  const loadCapacity = (pool: GreenhouseCapacityRow) => {
    setEditingCapacityId(pool.id);
    setCapForm({
      intent: pool.intent === "RESERVE_CAPACITY" ? "RESERVE_CAPACITY" : "RENT_SPACE",
      crop: pool.crop ?? "",
      variety: pool.variety ?? "",
      unit: pool.intent === "RENT_SPACE" ? "M2" : pool.unit || "PLANT",
      totalAmount: String(pool.totalAmount),
      windowFrom: toDateInput(pool.windowFrom),
      windowTo: toDateInput(pool.windowTo),
      notes: pool.notes ?? "",
      visibility: pool.visibility === "HIDDEN" ? "HIDDEN" : "PUBLIC",
      status: pool.status === "CLOSED" ? "CLOSED" : "OPEN",
    });
  };

  const resetInventory = () => {
    setEditingInventoryId(null);
    setInvForm(emptyInventoryForm());
  };

  const resetCapacity = () => {
    setEditingCapacityId(null);
    setCapForm(emptyCapacityForm());
  };

  const saveInventory = () => {
    const body = inventoryBody(invForm);
    if (!body.crop || !(body.quantity >= 0)) return;
    if (editingInventoryId != null) {
      updateInventory.mutate(
        { id: editingInventoryId, body },
        { onSuccess: () => resetInventory() },
      );
      return;
    }
    createInventory.mutate(body, { onSuccess: () => resetInventory() });
  };

  const saveCapacity = () => {
    const body = capacityBody(capForm);
    if (!(body.totalAmount > 0)) return;
    if (body.intent === "RESERVE_CAPACITY" && !body.crop) return;
    if (editingCapacityId != null) {
      updateCapacity.mutate(
        { id: editingCapacityId, body },
        { onSuccess: () => resetCapacity() },
      );
      return;
    }
    createCapacity.mutate(body, { onSuccess: () => resetCapacity() });
  };

  const inventoryPending = createInventory.isPending || updateInventory.isPending;
  const capacityPending = createCapacity.isPending || updateCapacity.isPending;

  return (
    <section className="space-y-4 rounded-2xl bg-white p-4 ring-1 ring-[#e5eae6]">
      <div>
        <h3 className="text-[13px] font-bold">چه چیزی دارید؟</h3>
        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
          نشای آماده، امکان تولید نشا برای تاریخ آینده، یا فضای قابل اجاره را ثبت کنید.
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-[12px] font-semibold text-[#1a3d2b]">نشای آماده</p>
        {(inventory.data ?? []).map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-2 rounded-xl bg-[#f7faf6] px-3 py-2 text-[12px] leading-6"
          >
            <button type="button" className="min-w-0 flex-1 text-right" onClick={() => loadInventory(item)}>
              <span className="font-semibold">
                #{item.id} {item.crop}
                {item.variety ? ` · ${item.variety}` : ""}
              </span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">
                {GREENHOUSE_PLANT_KIND_LABELS[item.plantKind] ?? item.plantKind}
                {item.supplyMode === "SEED_TO_SEEDLING"
                  ? " · تولید نشا برای تاریخ آینده"
                  : " · آماده تحویل"}
                {item.containerLabel ? ` · ${item.containerLabel}` : ""}
                {item.cellsPerTray
                  ? ` · ${item.cellsPerTray.toLocaleString("fa-IR")} سلولی`
                  : ""}
                {" — "}
                آزاد {item.available.toLocaleString("fa-IR")} / رزرو{" "}
                {item.reservedQuantity.toLocaleString("fa-IR")}
                {item.priceAmount != null
                  ? ` · ${Math.round(item.priceAmount).toLocaleString("fa-IR")} تومان`
                  : " · استعلام قیمت"}
              </span>
            </button>
            <button
              type="button"
              className="shrink-0 text-[11px] text-rose-700"
              onClick={() => deleteInventory.mutate(item.id)}
            >
              حذف
            </button>
          </div>
        ))}

        <div className="grid grid-cols-2 gap-2">
          <Input
            value={invForm.crop}
            onChange={(event) => setInvForm((prev) => ({ ...prev, crop: event.target.value }))}
            placeholder="گونه *"
          />
          <Input
            value={invForm.variety}
            onChange={(event) => setInvForm((prev) => ({ ...prev, variety: event.target.value }))}
            placeholder="رقم / واریته"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={invForm.plantKind}
            onChange={(event) =>
              setInvForm((prev) => ({
                ...prev,
                plantKind: event.target.value as typeof prev.plantKind,
              }))
            }
            className={selectClass}
          >
            <option value="SEEDLING">نشا</option>
            <option value="SAPLING">نهال</option>
            <option value="POTTED_PLANT">گیاه گلدانی</option>
          </select>
          <select
            value={invForm.supplyMode}
            onChange={(event) => {
              const supplyMode = event.target.value as typeof invForm.supplyMode;
              setInvForm((prev) => ({
                ...prev,
                supplyMode,
                stage:
                  supplyMode === "SEED_TO_SEEDLING" ? "SEEDLING" : prev.stage,
              }));
            }}
            className={selectClass}
          >
            <option value="STOCK">آماده تحویل</option>
            <option value="SEED_TO_SEEDLING">تولید نشا برای تاریخ آینده</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={invForm.stage}
            onChange={(event) =>
              setInvForm((prev) => ({
                ...prev,
                stage: event.target.value as typeof prev.stage,
              }))
            }
            className={selectClass}
          >
            <option value="READY_FOR_TRANSPLANT">{GREENHOUSE_STAGE_LABELS.READY_FOR_TRANSPLANT}</option>
            <option value="SEEDLING">{GREENHOUSE_STAGE_LABELS.SEEDLING}</option>
          </select>
          <select
            value={invForm.unit}
            onChange={(event) =>
              setInvForm((prev) => ({
                ...prev,
                unit: event.target.value as typeof prev.unit,
              }))
            }
            className={selectClass}
          >
            <option value="PLANT">بوته</option>
            <option value="TRAY">سینی</option>
            <option value="POT">گلدان</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {invForm.unit === "TRAY" ? (
            <Input
              inputMode="numeric"
              value={invForm.cellsPerTray}
              onChange={(event) =>
                setInvForm((prev) => ({ ...prev, cellsPerTray: event.target.value }))
              }
              placeholder="حجره در سینی (مثلاً ۷۲)"
            />
          ) : (
            <Input
              value={invForm.containerLabel}
              onChange={(event) =>
                setInvForm((prev) => ({ ...prev, containerLabel: event.target.value }))
              }
              placeholder="اندازه گلدان / بسته"
            />
          )}
          <Input
            inputMode="decimal"
            value={invForm.quantity}
            onChange={(event) => setInvForm((prev) => ({ ...prev, quantity: event.target.value }))}
            placeholder="تعداد قابل فروش *"
          />
        </div>
        {invForm.unit === "TRAY" ? (
          <Input
            value={invForm.containerLabel}
            onChange={(event) =>
              setInvForm((prev) => ({ ...prev, containerLabel: event.target.value }))
            }
            placeholder="برچسب ظرف (مثلاً سینی ۷۲)"
          />
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          <Input
            inputMode="decimal"
            value={invForm.priceAmount}
            onChange={(event) =>
              setInvForm((prev) => ({ ...prev, priceAmount: event.target.value }))
            }
            placeholder="قیمت (تومان) — خالی = توافقی"
          />
          <Input
            inputMode="decimal"
            value={invForm.minOrderQty}
            onChange={(event) =>
              setInvForm((prev) => ({ ...prev, minOrderQty: event.target.value }))
            }
            placeholder="حداقل سفارش"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={invForm.substrate}
            onChange={(event) =>
              setInvForm((prev) => ({
                ...prev,
                substrate: event.target.value as typeof prev.substrate,
              }))
            }
            className={selectClass}
          >
            <option value="">بستر کشت</option>
            {greenhouseSubstrateOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <Input
            type="date"
            value={invForm.readyFrom}
            onChange={(event) =>
              setInvForm((prev) => ({ ...prev, readyFrom: event.target.value }))
            }
            placeholder="آماده از"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={invForm.listingStatus}
            onChange={(event) =>
              setInvForm((prev) => ({
                ...prev,
                listingStatus: event.target.value as typeof prev.listingStatus,
              }))
            }
            className={selectClass}
          >
            <option value="ACTIVE">فعال</option>
            <option value="DEPLETED">تمام‌شده</option>
            <option value="WITHDRAWN">خارج از عرضه</option>
          </select>
          <select
            value={invForm.visibility}
            onChange={(event) =>
              setInvForm((prev) => ({
                ...prev,
                visibility: event.target.value as typeof prev.visibility,
              }))
            }
            className={selectClass}
          >
            <option value="PUBLIC">نمایش عمومی</option>
            <option value="HIDDEN">مخفی</option>
          </select>
        </div>
        <Textarea
          value={invForm.notes}
          onChange={(event) => setInvForm((prev) => ({ ...prev, notes: event.target.value }))}
          placeholder="یادداشت عمومی (ارتفاع، بسته‌بندی، مراقبت…)"
          rows={2}
          className="min-h-[4rem] rounded-xl text-[12px]"
        />
        <div className="flex gap-2">
          <Button type="button" size="sm" disabled={inventoryPending} onClick={saveInventory}>
            {editingInventoryId != null ? "ذخیره تغییرات" : "افزودن محصول"}
          </Button>
          {editingInventoryId != null ? (
            <Button type="button" size="sm" variant="outline" onClick={resetInventory}>
              انصراف
            </Button>
          ) : null}
        </div>
      </div>

      <div className="space-y-3 border-t pt-4">
        <p className="text-[12px] font-semibold text-[#1a3d2b]">سفارش تولید نشا / اجاره فضای گلخانه</p>
        {(capacity.data ?? []).map((pool) => (
          <div
            key={pool.id}
            className="flex items-start justify-between gap-2 rounded-xl bg-[#f7faf6] px-3 py-2 text-[12px] leading-6"
          >
            <button type="button" className="min-w-0 flex-1 text-right" onClick={() => loadCapacity(pool)}>
              <span className="font-semibold">
                #{pool.id}{" "}
                {pool.intent === "RENT_SPACE"
                  ? "اجاره فضای گلخانه"
                  : `سفارش تولید نشا ${pool.crop ?? ""}`.trim()}
                {pool.variety ? ` · ${pool.variety}` : ""}
              </span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">
                سقف {pool.totalAmount.toLocaleString("fa-IR")} / آزاد{" "}
                {pool.available.toLocaleString("fa-IR")} {pool.unit}
                {pool.windowFrom || pool.windowTo
                  ? ` · ${toDateInput(pool.windowFrom) || "?"} تا ${toDateInput(pool.windowTo) || "?"}`
                  : ""}
              </span>
            </button>
            <button
              type="button"
              className="shrink-0 text-[11px] text-rose-700"
              onClick={() => deleteCapacity.mutate(pool.id)}
            >
              حذف
            </button>
          </div>
        ))}

        <select
          value={capForm.intent}
          onChange={(event) => {
            const intent = event.target.value as typeof capForm.intent;
            setCapForm((prev) => ({
              ...prev,
              intent,
              unit: intent === "RENT_SPACE" ? "M2" : prev.unit === "M2" ? "PLANT" : prev.unit,
            }));
          }}
          className={selectClass}
        >
          <option value="RENT_SPACE">اجاره فضای گلخانه</option>
          <option value="RESERVE_CAPACITY">سفارش تولید نشا</option>
        </select>
        {capForm.intent === "RESERVE_CAPACITY" ? (
          <div className="grid grid-cols-2 gap-2">
            <Input
              value={capForm.crop}
              onChange={(event) => setCapForm((prev) => ({ ...prev, crop: event.target.value }))}
              placeholder="گونه *"
            />
            <Input
              value={capForm.variety}
              onChange={(event) => setCapForm((prev) => ({ ...prev, variety: event.target.value }))}
              placeholder="رقم"
            />
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          <Input
            inputMode="decimal"
            value={capForm.totalAmount}
            onChange={(event) =>
              setCapForm((prev) => ({ ...prev, totalAmount: event.target.value }))
            }
            placeholder={capForm.intent === "RENT_SPACE" ? "متر آزاد *" : "مقدار ظرفیت *"}
          />
          {capForm.intent === "RESERVE_CAPACITY" ? (
            <select
              value={capForm.unit}
              onChange={(event) => setCapForm((prev) => ({ ...prev, unit: event.target.value }))}
              className={selectClass}
            >
              <option value="PLANT">بوته</option>
              <option value="TRAY">سینی</option>
              <option value="POT">گلدان</option>
            </select>
          ) : (
            <Input value="متر مربع" disabled className="h-9" />
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="date"
            value={capForm.windowFrom}
            onChange={(event) =>
              setCapForm((prev) => ({ ...prev, windowFrom: event.target.value }))
            }
          />
          <Input
            type="date"
            value={capForm.windowTo}
            onChange={(event) =>
              setCapForm((prev) => ({ ...prev, windowTo: event.target.value }))
            }
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={capForm.status}
            onChange={(event) =>
              setCapForm((prev) => ({
                ...prev,
                status: event.target.value as typeof prev.status,
              }))
            }
            className={selectClass}
          >
            <option value="OPEN">باز</option>
            <option value="CLOSED">بسته</option>
          </select>
          <select
            value={capForm.visibility}
            onChange={(event) =>
              setCapForm((prev) => ({
                ...prev,
                visibility: event.target.value as typeof prev.visibility,
              }))
            }
            className={selectClass}
          >
            <option value="PUBLIC">نمایش عمومی</option>
            <option value="HIDDEN">مخفی</option>
          </select>
        </div>
        <Textarea
          value={capForm.notes}
          onChange={(event) => setCapForm((prev) => ({ ...prev, notes: event.target.value }))}
          placeholder="یادداشت"
          rows={2}
          className="min-h-[4rem] rounded-xl text-[12px]"
        />
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={capacityPending}
            onClick={saveCapacity}
          >
            {editingCapacityId != null ? "ذخیره ظرفیت" : "افزودن ظرفیت / فضا"}
          </Button>
          {editingCapacityId != null ? (
            <Button type="button" size="sm" variant="ghost" onClick={resetCapacity}>
              انصراف
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
};
