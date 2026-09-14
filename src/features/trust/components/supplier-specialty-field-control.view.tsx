"use client";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
import { TagChipInput } from "@/components/tag-chip-input";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { asStringArray } from "@/features/trust/supplier-specialty-form.shared";
import type { SpecialtyFieldDef } from "@/features/trust/trust.types";

export const RequiredMark = () => (
  <span className="text-destructive" aria-hidden>
    *
  </span>
);

export const SpecialtyFieldControl = ({
  field,
  value,
  onChange,
  disabled,
}: {
  field: SpecialtyFieldDef;
  value: unknown;
  onChange: (next: unknown) => void;
  disabled?: boolean;
}) => {
  if (field.type === "textarea") {
    return (
      <Textarea
        className="mt-1.5 min-h-24 rounded-2xl"
        rows={4}
        placeholder={field.placeholder}
        disabled={disabled}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  if (field.type === "number") {
    return (
      <Input
        className="mt-1.5 h-12 rounded-2xl"
        type="number"
        inputMode="numeric"
        min={0}
        max={80}
        placeholder={field.placeholder}
        disabled={disabled}
        value={value == null || value === "" ? "" : String(value)}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
      />
    );
  }
  if (field.type === "multi_select" && (field.options?.length ?? 0) > 0) {
    const options = (field.options ?? []).map((option) => ({
      id: option.value,
      label: option.label,
    }));
    const labelById = new Map(options.map((option) => [option.id, option.label]));
    return (
      <div className="mt-1.5">
        <ChipSearchMultiSelect
          placeholder={field.placeholder || "انتخاب کنید"}
          options={options}
          value={asStringArray(value)}
          onChange={onChange}
          disabled={disabled}
          resolveLabel={(id) => labelById.get(id) ?? id}
        />
      </div>
    );
  }
  if (field.type === "tags" || field.type === "multi_select") {
    return (
      <div className="mt-1.5">
        <TagChipInput
          value={asStringArray(value)}
          onChange={onChange}
          suggestions={(field.options ?? []).map((option) => option.value)}
          placeholder={field.placeholder || "افزودن…"}
          disabled={disabled}
        />
      </div>
    );
  }
  if (field.type === "select") {
    return (
      <select
        className="mt-1.5 flex h-12 w-full rounded-2xl border border-input bg-background px-3.5 text-sm"
        disabled={disabled}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">انتخاب کنید</option>
        {(field.options ?? []).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
  return (
    <Input
      className="mt-1.5 h-12 rounded-2xl"
      type="text"
      placeholder={field.placeholder}
      disabled={disabled}
      value={value == null ? "" : String(value)}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};
