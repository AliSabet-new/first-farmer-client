"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type {
  CategoryAttributeField,
  CategoryAttributeFieldType,
} from "@/features/category/category-attribute-fields.utils";
import { sortCategoryAttributeFields } from "@/features/category/category-attribute-fields.utils";

type CategoryAttributeFieldsFormProps = {
  fields: CategoryAttributeField[];
  title?: string;
  values: Record<string, unknown>;
  disabled?: boolean;
  onChange: (next: Record<string, unknown>) => void;
};

const SELECT_CLASS =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50";

const resolveFieldType = (type: unknown): CategoryAttributeFieldType => {
  const normalized = String(type ?? "text").trim().toLowerCase();
  if (normalized === "number" || normalized === "select" || normalized === "boolean") {
    return normalized;
  }
  return "text";
};

export const CategoryAttributeFieldsForm = ({
  fields,
  title = "مشخصات تکمیلی",
  values,
  disabled = false,
  onChange,
}: CategoryAttributeFieldsFormProps) => {
  if (fields.length === 0) return null;

  const sortedFields = sortCategoryAttributeFields(fields);

  const updateValue = (field: CategoryAttributeField, raw: unknown) => {
    const next = { ...values };
    if (raw == null || raw === "") {
      delete next[field.key];
    } else {
      next[field.key] = raw;
    }
    onChange(next);
  };

  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {sortedFields.map((field) => {
          const value = values[field.key];
          const fieldType = resolveFieldType(field.type);

          if (fieldType === "boolean") {
            return (
              <div
                key={field.key}
                className="flex items-center justify-between gap-3 rounded-lg border bg-background px-3 py-2 sm:col-span-2"
              >
                <Label className="text-sm font-medium">
                  {field.label}
                  {field.required ? <span className="text-destructive"> *</span> : null}
                </Label>
                <Switch
                  checked={Boolean(value)}
                  disabled={disabled}
                  onCheckedChange={(checked) => updateValue(field, checked)}
                />
              </div>
            );
          }

          if (fieldType === "select") {
            return (
              <div key={field.key} className="space-y-2">
                <Label>
                  {field.label}
                  {field.required ? <span className="text-destructive"> *</span> : null}
                </Label>
                <select
                  value={value == null ? "" : String(value)}
                  disabled={disabled}
                  className={SELECT_CLASS}
                  onChange={(event) => updateValue(field, event.target.value || undefined)}
                >
                  <option value="">{field.placeholder || "انتخاب کنید"}</option>
                  {(field.options ?? []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          return (
            <div key={field.key} className="space-y-2">
              <Label>
                {field.label}
                {field.required ? <span className="text-destructive"> *</span> : null}
                {field.unit ? (
                  <span className="text-xs text-muted-foreground"> ({field.unit})</span>
                ) : null}
              </Label>
              <Input
                type={fieldType === "number" ? "number" : "text"}
                inputMode={fieldType === "number" ? "decimal" : undefined}
                dir={fieldType === "number" ? "ltr" : "rtl"}
                disabled={disabled}
                placeholder={field.placeholder ?? undefined}
                value={value == null ? "" : String(value)}
                onChange={(event) => {
                  const nextRaw = event.target.value;
                  if (!nextRaw.trim()) {
                    updateValue(field, undefined);
                    return;
                  }
                  if (fieldType === "number") {
                    const numeric = Number(nextRaw.replace(/[^\d.-]/g, ""));
                    updateValue(field, Number.isFinite(numeric) ? numeric : nextRaw);
                    return;
                  }
                  updateValue(field, nextRaw);
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
