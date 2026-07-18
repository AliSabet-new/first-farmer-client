"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { CategoryAttributeField } from "@/features/category/category-attribute-fields.utils";
import {
  slugifyAttributeKey,
  sortCategoryAttributeFields,
} from "@/features/category/category-attribute-fields.utils";

const FIELD_TYPE_OPTIONS = [
  { value: "text", label: "متن" },
  { value: "number", label: "عدد" },
  { value: "select", label: "انتخابی" },
  { value: "boolean", label: "بله / خیر" },
] as const;

type CategoryAttributeFieldsEditorProps = {
  value: CategoryAttributeField[];
  disabled?: boolean;
  onChange: (next: CategoryAttributeField[]) => void;
};

const createEmptyField = (): CategoryAttributeField => ({
  key: "",
  label: "",
  type: "text",
  required: false,
  placeholder: "",
  unit: "",
  options: [],
  sortOrder: 0,
});

export const CategoryAttributeFieldsEditor = ({
  value,
  disabled = false,
  onChange,
}: CategoryAttributeFieldsEditorProps) => {
  const fields = sortCategoryAttributeFields(value);

  const updateField = (index: number, patch: Partial<CategoryAttributeField>) => {
    const next = fields.map((field, fieldIndex) =>
      fieldIndex === index ? { ...field, ...patch } : field,
    );
    onChange(next);
  };

  const removeField = (index: number) => {
    onChange(fields.filter((_, fieldIndex) => fieldIndex !== index));
  };

  const addField = () => {
    onChange([...fields, createEmptyField()]);
  };

  return (
    <div className="space-y-3 rounded-xl border border-dashed border-border p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">فیلدهای اختصاصی این دسته</p>
          <p className="text-xs text-muted-foreground">
            این فیلدها در فرم آگهی/محصول و صفحه جزئیات نمایش داده می‌شوند.
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={addField}>
          <Plus className="size-4" />
          افزودن فیلد
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">هنوز فیلدی تعریف نشده است.</p>
      ) : null}

      <div className="space-y-3">
        {fields.map((field, index) => (
          <div key={`${field.key}-${index}`} className="space-y-3 rounded-lg border bg-muted/20 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">فیلد {index + 1}</p>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-8 text-destructive"
                disabled={disabled}
                onClick={() => removeField(index)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>عنوان نمایشی</Label>
                <Input
                  value={field.label}
                  disabled={disabled}
                  placeholder="مثلاً: وضعیت"
                  onChange={(event) => {
                    const label = event.target.value;
                    updateField(index, {
                      label,
                      key: field.key || slugifyAttributeKey(label),
                    });
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>کلید (انگلیسی)</Label>
                <Input
                  dir="ltr"
                  value={field.key}
                  disabled={disabled}
                  placeholder="condition"
                  onChange={(event) => updateField(index, { key: slugifyAttributeKey(event.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>نوع فیلد</Label>
                <select
                  value={field.type}
                  disabled={disabled}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                  onChange={(event) => {
                    const next = event.target.value as CategoryAttributeField["type"];
                    updateField(index, {
                      type: next,
                      options: next === "select" ? field.options ?? [""] : [],
                    });
                  }}
                >
                  {FIELD_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>واحد نمایش (اختیاری)</Label>
                <Input
                  value={field.unit ?? ""}
                  disabled={disabled}
                  placeholder="مثلاً: ساعت"
                  onChange={(event) => updateField(index, { unit: event.target.value || null })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Placeholder (اختیاری)</Label>
                <Input
                  value={field.placeholder ?? ""}
                  disabled={disabled}
                  onChange={(event) => updateField(index, { placeholder: event.target.value || null })}
                />
              </div>
            </div>

            {field.type === "select" ? (
              <div className="space-y-2">
                <Label>گزینه‌ها (هر خط یک گزینه)</Label>
                <textarea
                  className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={disabled}
                  value={(field.options ?? []).join("\n")}
                  onChange={(event) =>
                    updateField(index, {
                      options: event.target.value
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            ) : null}

            <label className="flex items-center gap-2 text-sm">
              <Switch
                checked={Boolean(field.required)}
                disabled={disabled}
                onCheckedChange={(checked) => updateField(index, { required: checked })}
              />
              الزامی
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};
