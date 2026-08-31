"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image as AppImage } from "@/components/app-image";
import { ImagePlus, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

const MAX_BYTES = 12 * 1024 * 1024;

export type GalleryItem =
  | { source: "existing"; path: string; url?: string }
  | { source: "new"; clientId: string; file: File };

type ImageGalleryPickerProps = {
  items: GalleryItem[];
  onChange: (items: GalleryItem[]) => void;
  maxCount?: number;
  disabled?: boolean;
  title?: string;
  description?: string;
  multiple?: boolean;
};

const createClientId = () =>
  `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

type PreviewItem = {
  key: string;
  url: string;
  index: number;
};

export const ImageGalleryPicker = ({
  items,
  onChange,
  maxCount = 12,
  disabled = false,
  title = "گالری تصاویر",
  description = "حداکثر ۱۲ تصویر از محل فعالیت، انبار یا محصولات",
  multiple = true,
}: ImageGalleryPickerProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayPreviews = useMemo<PreviewItem[]>(
    () =>
      items.map((item, index) => ({
        key: item.source === "existing" ? item.path : item.clientId,
        url:
          item.source === "existing"
            ? resolveStorageUrl(item.url || item.path) || ""
            : URL.createObjectURL(item.file),
        index,
      })),
    [items],
  );

  // Revoke blob URLs only after the next preview set replaces them (or on unmount).
  // Never revoke stored item URLs on step unmount — that blanks previews when returning.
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
    const next = multiple ? [...items] : [];
    for (const file of Array.from(picked)) {
      if (next.length >= maxCount) {
        setLocalError(`حداکثر ${maxCount} تصویر مجاز است`);
        break;
      }
      if (!file.type.startsWith("image/")) {
        setLocalError("فقط تصویر مجاز است");
        continue;
      }
      if (file.size > MAX_BYTES) {
        setLocalError("حجم هر تصویر حداکثر ۱۲ مگابایت است");
        continue;
      }
      next.push({
        source: "new",
        clientId: createClientId(),
        file,
      });
    }
    onChange(multiple ? next : next.slice(0, 1));
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <Upload className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium">{title}</p>
          <p className="text-[11px] leading-5 text-muted-foreground">{description}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || items.length >= maxCount}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="size-4" />
            افزودن تصویر
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple={multiple}
            className="hidden"
            onChange={(e) => {
              handlePick(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {displayPreviews.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {displayPreviews.map((preview) => (
            <div
              key={preview.key}
              className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
            >
              {preview.url ? (
                <AppImage
                  src={preview.url}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : null}
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeAt(preview.index)}
                className={cn(
                  "absolute end-1 top-1 flex size-7 items-center justify-center rounded-full bg-black/55 text-white",
                  disabled && "opacity-50",
                )}
                aria-label="حذف"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {localError ? <p className="text-xs text-destructive">{localError}</p> : null}
    </div>
  );
};

export const galleryNewFiles = (items: GalleryItem[]) =>
  items
    .filter(
      (item): item is Extract<GalleryItem, { source: "new" }> =>
        item.source === "new",
    )
    .map((i) => i.file);

export const galleryKeptPaths = (items: GalleryItem[]) =>
  items
    .filter(
      (item): item is Extract<GalleryItem, { source: "existing" }> =>
        item.source === "existing",
    )
    .map((i) => i.path);
