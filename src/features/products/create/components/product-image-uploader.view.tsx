"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, ImagePlus, Trash2, X } from "lucide-react";

import { cn } from "@/lib/utils";

const MAX_IMAGES = 10;
const MAX_BYTES = 8 * 1024 * 1024;

type ProductImageUploaderProps = {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
  error?: string | null;
  title?: string;
  description?: string;
  tip?: string;
};

type PreviewItem = {
  id: string;
  url: string;
  file: File;
};

export const ProductImageUploader = ({
  files,
  onChange,
  disabled = false,
  error,
  title = "تصاویر محصول",
  description = "حداقل ۱ و حداکثر ۱۰ تصویر — اولین تصویر به‌عنوان کاور نمایش داده می‌شود",
  tip = "تصاویر واضح از محصول، برداشت یا بسته‌بندی باعث جذب خریدار بیشتر می‌شود.",
}: ProductImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<PreviewItem[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const next = files.map((file, index) => ({
      id: `${file.name}-${file.size}-${index}`,
      url: URL.createObjectURL(file),
      file,
    }));

    setPreviews(next);

    return () => {
      for (const item of next) URL.revokeObjectURL(item.url);
    };
  }, [files]);

  const handlePick = (picked: FileList | null) => {
    if (!picked?.length) return;

    setLocalError(null);
    const next = [...files];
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

      next.push(file);
    }

    if (invalid.length > 0) setLocalError(invalid[0]);
    onChange(next);

    if (inputRef.current) inputRef.current.value = "";
  };

  const removeAt = (index: number) => {
    onChange(files.filter((_, fileIndex) => fileIndex !== index));
  };

  const moveToCover = (index: number) => {
    if (index === 0) return;
    const next = [...files];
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
          <p className="text-sm font-bold text-foreground">{title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          {files.length}/{MAX_IMAGES}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {previews.map((preview, index) => (
          <div
            key={preview.id}
            className={cn(
              "group relative aspect-square overflow-hidden rounded-xl border bg-muted/40",
              index === 0 ? "border-primary ring-2 ring-primary/20" : "border-border",
            )}
          >
            <Image src={preview.url} alt="" fill className="object-cover" unoptimized />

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

        {files.length < MAX_IMAGES ? (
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

      <div className="flex items-start gap-2 rounded-xl border border-primary/15 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-primary">
        <Camera className="mt-0.5 size-4 shrink-0" />
        <p>{tip}</p>
      </div>

      {localError || error ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
          <X className="size-3.5" />
          {localError ?? error}
        </p>
      ) : null}
    </div>
  );
};
