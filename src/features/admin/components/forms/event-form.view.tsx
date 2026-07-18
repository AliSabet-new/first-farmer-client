"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { DropZone } from "@/components/drop-zone";
import { PersianDateTimePicker } from "@/components/persian-datetime-picker/persian-datetime-picker.view";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  AdminSelectField,
  AdminTextareaField,
  AdminTextField,
} from "@/features/admin/components/admin-form-fields.view";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type EventFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

const toIsoStringOrEmpty = (value?: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
};

export const EventForm = ({ record, isPending, mode, onSave }: EventFormProps) => {
  const [title, setTitle] = useState(String(record?.title ?? ""));
  const [startsAt, setStartsAt] = useState(toIsoStringOrEmpty(record?.startsAt));
  const [endsAt, setEndsAt] = useState(toIsoStringOrEmpty(record?.endsAt));
  const [publishedAt, setPublishedAt] = useState(toIsoStringOrEmpty(record?.publishedAt));
  const [location, setLocation] = useState(String(record?.location ?? ""));
  const [category, setCategory] = useState(String(record?.category ?? ""));
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [description, setDescription] = useState(String(record?.description ?? ""));
  const [executor, setExecutor] = useState(String(record?.executor ?? ""));
  const [sponsor, setSponsor] = useState(String(record?.sponsor ?? ""));
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  useEffect(() => {
    setTitle(String(record?.title ?? ""));
    setStartsAt(toIsoStringOrEmpty(record?.startsAt));
    setEndsAt(toIsoStringOrEmpty(record?.endsAt));
    setPublishedAt(toIsoStringOrEmpty(record?.publishedAt));
    setLocation(String(record?.location ?? ""));
    setCategory(String(record?.category ?? ""));
    setDescription(String(record?.description ?? ""));
    setExecutor(String(record?.executor ?? ""));
    setSponsor(String(record?.sponsor ?? ""));
    setMediaFile(null);
  }, [record]);

  const categoryQuery = useQuery({
    queryKey: ["admin", "categories", "event-suggestions"],
    enabled: categoryPickerOpen,
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("categories", {
        page: 0,
        limit: 100,
        domain: "EVENT",
        status: "ACTIVE",
      });
      const values = response.data.data
        .map((item) => String(item.name ?? "").trim())
        .filter((value) => value.length > 0);
      return Array.from(new Set(values));
    },
  });

  const categoryOptions = Array.from(
    new Set([...(category ? [category] : []), ...(categoryQuery.data ?? [])]),
  ).map((value) => ({ value, label: value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({
      title: title.trim(),
      startsAt,
      endsAt: endsAt || null,
      publishedAt: publishedAt || null,
      location: location.trim() || null,
      category: category.trim() || null,
      description: description.trim() || null,
      executor: executor.trim() || null,
      sponsor: sponsor.trim() || null,
      mediaFile,
    });
  };

  const existingPreview =
    Array.isArray(record?.media) && record.media.length > 0 && typeof record.media[0] === "object" && record.media[0] != null
      ? resolveStorageUrl(String((record.media[0] as Record<string, unknown>).filePath ?? ""))
      : null;

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminTextField label="عنوان" value={title} onChange={setTitle} />
      <div className="grid gap-4 sm:grid-cols-2">
        <PersianDateTimePicker label="شروع" value={startsAt || null} onChange={setStartsAt} />
        <PersianDateTimePicker
          label="پایان"
          value={endsAt || null}
          onChange={setEndsAt}
          onClear={() => setEndsAt("")}
        />
      </div>
      <div className="space-y-1">
        <PersianDateTimePicker
          label="زمان انتشار در سایت"
          value={publishedAt || null}
          onChange={setPublishedAt}
          onClear={() => setPublishedAt("")}
        />
        <p className="text-xs text-muted-foreground">
          خالی = انتشار فوری. اگر زمان آینده بگذارید، رویداد تا آن لحظه در سایت دیده نمی‌شود.
        </p>
      </div>
      <AdminTextField label="مکان" value={location} onChange={setLocation} />
      <AdminSelectField
        label="دسته"
        value={category || null}
        onChange={(value) => setCategory(value ?? "")}
        options={categoryOptions}
        isLoading={categoryQuery.isLoading || categoryQuery.isFetching}
        onOpenChange={setCategoryPickerOpen}
        placeholder="انتخاب دسته رویداد"
      />
      <AdminTextField label="برگزارکننده" value={executor} onChange={setExecutor} />
      <AdminTextField label="حامی" value={sponsor} onChange={setSponsor} />
      <DropZone
        label="تصویر رویداد"
        value={mediaFile}
        onChange={setMediaFile}
        preview={mediaFile ? undefined : existingPreview}
        accept="image/*"
        previewHeight="h-32"
        helperText="یک تصویر برای رویداد انتخاب کنید"
      />
      <AdminTextareaField label="توضیحات" value={description} onChange={setDescription} rows={6} />
      <Button
        type="submit"
        className="w-full"
        disabled={isPending || !title.trim() || !startsAt || !category.trim()}
      >
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد رویداد" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
