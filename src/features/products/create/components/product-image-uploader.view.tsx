"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { Camera, ImagePlus, Trash2, X } from "lucide-react";

import { RequiredMark } from "@/components/required-mark";
import { cn } from "@/lib/utils";
import type { ListingImageGalleryItem } from "@/features/products/create/components/listing-image-gallery.types";

const MAX_IMAGES = 10;
const MAX_BYTES = 8 * 1024 * 1024;

type ProductImageUploaderProps = {
  items: ListingImageGalleryItem[];
  onChange: (items: ListingImageGalleryItem[]) => void;
  disabled?: boolean;
  error?: string | null;
  title?: string;
  description?: string;
  tip?: string;
  required?: boolean;
};

type PreviewItem = {
  key: string;
  url: string;
  index: number;
};

export const ProductImageUploader = ({
  items,
  onChange,
  disabled = false,
  error,
  title = "تصاویر محصول",
  description = "حداقل ۱ و حداکثر ۱۰ تصویر — اولین تصویر به‌عنوان کاور نمایش داده می‌شود",
  tip = "تصاویر واضح از محصول، برداشت یا بسته‌بندی باعث جذب خریدار بیشتر می‌شود.",
  required = false,
}: ProductImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const displayPreviews = useMemo<PreviewItem[]>(
    () =>
      items.map((item, index) => ({
        key: item.source === "existing" ? `existing-${item.id}` : item.clientId,
        url: item.source === "existing" ? item.url : URL.createObjectURL(item.file),
        index,
      })),
    [items],
  );

  // Revoke blob URLs only after the next preview set replaces them (or on unmount).
  // Never revoke inside useMemo — React Compiler can re-run memos and blank the preview.
  useEffect(() => {
    const blobUrls = displayPreviews
      .map((preview) => preview.url)
      .filter((url) => url.startsWith("blob:"));

    return () => {
      for (const url of blobUrls) URL.revokeObjectURL(url);
    };
  }, [displayPreviews]);

  const handlePick = (picked: FileList | null) => {
    if (!picked?.length) return;

    setLocalError(null);
    const next = [...items];
    const invalid: string[] = [];

    for (const file of Array.from(picked)) {
      if (next.length >= MAX_IMAGES) {
        invalid.push(`حداکثر ${MAX_IMAGES} تصویر مجاز است.`);
        break;
      }

      if (!file.type.startsWith("image/")) {
        invalid.push("فقط فایل تصویری مجاز است.");
        continue;
      }

      if (file.size > MAX_BYTES) {
        invalid.push("هر تصویر حداکثر ۸ مگابایت باشد.");
        continue;
      }

      next.push({
        source: "new",
        file,
        clientId: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    }

    if (invalid.length > 0) setLocalError(invalid[0]);
    onChange(next);

    if (inputRef.current) inputRef.current.value = "";
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  const moveToCover = (index: number) => {
    if (index === 0) return;
    const next = [...items];
    const [selected] = next.splice(index, 1);
    next.unshift(selected);
    onChange(next);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    handlePick(event.dataTransfer.files);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-foreground">
            {title}
            {required ? <RequiredMark /> : null}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          {items.length}/{MAX_IMAGES}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {displayPreviews.map((preview, index) => (
          <div
            key={preview.key}
            className={cn(
              "group relative aspect-square overflow-hidden rounded-xl border bg-muted/40",
              index === 0 ? "border-primary ring-2 ring-primary/20" : "border-border",
            )}
          >
            {preview.url ? (
              <Image
                src={preview.url}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            ) : null}

            {index === 0 ? (
              <span className="absolute right-1.5 top-1.5 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                کاور
              </span>
            ) : null}

            <button
              type="button"
              disabled={disabled}
              onClick={() => removeAt(index)}
              className="absolute left-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-md bg-black/55 text-white backdrop-blur-sm"
              aria-label="حذف تصویر"
            >
              <Trash2 className="size-3.5" />
            </button>

            {index > 0 ? (
              <button
                type="button"
                disabled={disabled}
                onClick={() => moveToCover(index)}
                className="absolute bottom-1.5 left-1.5 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-gray-800 shadow"
              >
                کاور
              </button>
            ) : null}
          </div>
        ))}

        {items.length < MAX_IMAGES ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed bg-primary/5 text-primary transition hover:border-primary/50 hover:bg-primary/10 disabled:opacity-60",
              dragging ? "border-primary/60 bg-primary/10" : "border-primary/30",
            )}
          >
            <ImagePlus className="size-6" />
            <span className="text-[11px] font-semibold">افزودن یا کشیدن</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        disabled={disabled}
        onChange={(event) => handlePick(event.target.files)}
      />

      {tip ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900">
          <Camera className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p>{tip}</p>
        </div>
      ) : null}

      {localError || error ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
          <X className="size-3.5" />
          {localError ?? error}
        </p>
      ) : null}
    </div>
  );
};
