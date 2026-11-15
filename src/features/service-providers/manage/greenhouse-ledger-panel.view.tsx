"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateGreenhouseCapacity,
  useCreateGreenhouseInventory,
  useDeleteGreenhouseCapacity,
  useDeleteGreenhouseInventory,
  useGreenhouseCapacity,
  useGreenhouseInventory,
} from "@/features/service-providers/api/use-greenhouse-ledger.api";

export const GreenhouseLedgerPanel = () => {
  const inventory = useGreenhouseInventory();
  const capacity = useGreenhouseCapacity();
  const createInventory = useCreateGreenhouseInventory();
  const createCapacity = useCreateGreenhouseCapacity();
  const deleteInventory = useDeleteGreenhouseInventory();
  const deleteCapacity = useDeleteGreenhouseCapacity();
  const [crop, setCrop] = useState("گوجه");
  const [quantity, setQuantity] = useState("100");
  const [area, setArea] = useState("500");

  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-[#e5eae6]">
      <h3 className="text-[13px] font-bold">نشا و ظرفیت گلخانه</h3>
      <p className="text-[11px] leading-5 text-muted-foreground">
        موجودی فقط نشا، نهال و گیاه آماده انتقال است. مقدار رزروشده را سیستم نگه می‌دارد.
      </p>

      <div className="space-y-2">
        {(inventory.data ?? []).map((item) => (
          <p key={item.id} className="flex items-center justify-between gap-2 text-[12px] leading-6">
            <span>
              #{item.id} {item.crop} — موجود {item.quantity.toLocaleString("fa-IR")} / رزرو{" "}
              {item.reservedQuantity.toLocaleString("fa-IR")} / آزاد{" "}
              {item.available.toLocaleString("fa-IR")}
            </span>
            <button
              type="button"
              className="text-[11px] text-rose-700"
              onClick={() => deleteInventory.mutate(item.id)}
            >
              حذف
            </button>
          </p>
        ))}
        <div className="flex gap-2">
          <Input value={crop} onChange={(event) => setCrop(event.target.value)} placeholder="گونه" />
          <Input
            inputMode="decimal"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="تعداد سینی"
          />
        </div>
        <Button
          type="button"
          size="sm"
          disabled={createInventory.isPending}
          onClick={() =>
            createInventory.mutate({
              crop: crop.trim(),
              plantKind: "SEEDLING",
              stage: "READY_FOR_TRANSPLANT",
              unit: "TRAY",
              quantity: Number(quantity),
              visibility: "PUBLIC",
              listingStatus: "ACTIVE",
            })
          }
        >
          افزودن نشا
        </Button>
      </div>

      <div className="space-y-2 border-t pt-3">
        {(capacity.data ?? []).map((pool) => (
          <p key={pool.id} className="flex items-center justify-between gap-2 text-[12px] leading-6">
            <span>
              #{pool.id} {pool.intent === "RENT_SPACE" ? "فضا" : pool.crop} — سقف{" "}
              {pool.totalAmount.toLocaleString("fa-IR")} / رزرو {pool.reservedAmount.toLocaleString("fa-IR")} / آزاد{" "}
              {pool.available.toLocaleString("fa-IR")} {pool.unit}
            </span>
            <button
              type="button"
              className="text-[11px] text-rose-700"
              onClick={() => deleteCapacity.mutate(pool.id)}
            >
              حذف
            </button>
          </p>
        ))}
        <Input value={area} onChange={(event) => setArea(event.target.value)} placeholder="متر آزاد" />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={createCapacity.isPending}
          onClick={() =>
            createCapacity.mutate({
              intent: "RENT_SPACE",
              unit: "M2",
              totalAmount: Number(area),
              visibility: "PUBLIC",
              status: "OPEN",
            })
          }
        >
          افزودن فضای آزاد
        </Button>
      </div>
    </section>
  );
};
