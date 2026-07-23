"use client";

import { Check } from "lucide-react";

import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";

export type ProvinceOptionLike = {
  id: number;
  name: string;
};

type ProvinceMultiSelectProps = {
  provinces: ProvinceOptionLike[];
  value: number[];
  onChange: (provinceIds: number[]) => void;
  label?: string;
  hint?: string;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
};

export const coverageNotesFromProvinceIds = (
  provinceIds: number[],
  provinces: ProvinceOptionLike[],
) => {
  const byId = new Map(provinces.map((province) => [province.id, province.name]));
  return provinceIds
    .map((id) => byId.get(id))
    .filter((name): name is string => Boolean(name))
    .join("، ");
};

export const provinceIdsFromCoverageNotes = (
  notes: string | null | undefined,
  provinces: ProvinceOptionLike[],
) => {
  if (!notes?.trim() || provinces.length === 0) return [] as number[];

  const parts = notes
    .split(/[،,]/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return [];

  const byName = new Map(provinces.map((province) => [province.name.trim(), province.id]));
  const ids: number[] = [];

  for (const part of parts) {
    const id = byName.get(part);
    if (id != null && !ids.includes(id)) ids.push(id);
  }

  return ids;
};

export const ProvinceMultiSelect = ({
  provinces,
  value,
  onChange,
  label = "استان‌های تحت پوشش",
  hint = "استان‌هایی که در آن‌ها خدمات یا ارسال دارید را انتخاب کنید",
  disabled = false,
  loading = false,
  className,
}: ProvinceMultiSelectProps) => {
  const toggle = (provinceId: number) => {
    if (disabled) return;
    if (value.includes(provinceId)) {
      onChange(value.filter((id) => id !== provinceId));
      return;
    }
    onChange([...value, provinceId]);
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label ? <p className="text-sm font-medium text-foreground">{label}</p> : null}
      {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}

      {loading ? (
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 8 }).map((_, index) => (
            <Shimmer key={index} className="h-8 w-20 rounded-full" delayMs={index * 30} />
          ))}
        </div>
      ) : (
        <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-border/80 bg-background p-2.5">
          {provinces.map((province) => {
            const selected = value.includes(province.id);

            return (
              <button
                key={province.id}
                type="button"
                disabled={disabled}
                onClick={() => toggle(province.id)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition",
                  selected
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
                  disabled && "opacity-60",
                )}
              >
                {selected ? <Check size={12} className="shrink-0" /> : null}
                {province.name}
              </button>
            );
          })}
        </div>
      )}

      {value.length > 0 ? (
        <p className="text-[11px] text-muted-foreground">
          {value.length.toLocaleString("fa-IR")} استان انتخاب شده
        </p>
      ) : null}
    </div>
  );
};
