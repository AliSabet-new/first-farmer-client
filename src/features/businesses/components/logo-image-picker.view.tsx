"use client";

import { useRef, useState } from "react";
import { Image as AppImage } from "@/components/app-image";
import { Camera, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

const MAX_BYTES = 8 * 1024 * 1024;

type LogoImagePickerProps = {
  value: File | null;
  existingUrl?: string | null;
  onChange: (file: File | null) => void;
  onClearExisting?: () => void;
  disabled?: boolean;
  className?: string;
  label?: string;
  hint?: string;
};

export const LogoImagePicker = ({
  value,
  existingUrl,
  onChange,
  onClearExisting,
  disabled = false,
  className,
  label = "لوگو کسب‌وکار",
  hint,
}: LogoImagePickerProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const displayUrl = value
    ? previewUrl
    : existingUrl
      ? (resolveStorageUrl(existingUrl) ?? existingUrl)
      : null;

  const handlePick = (picked: FileList | null) => {
    if (!picked?.[0]) return;
    const file = picked[0];
    setLocalError(null);

    if (!file.type.startsWith("image/")) {
      setLocalError("فقط تصویر مجاز است");
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError("حجم تصویر حداکثر ۸ مگابایت است");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    onChange(file);
    onClearExisting?.();
  };

  const clear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    onChange(null);
    onClearExisting?.();
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div>
        <p className="text-[13px] font-medium">{label}</p>
        {hint ? (
          <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/30 transition hover:border-primary/40 hover:bg-muted/50",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          {displayUrl ? (
            <AppImage
              src={displayUrl}
              alt="تصویر پروفایل"
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <Camera className="size-6 text-muted-foreground" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="rounded-xl"
          >
            {displayUrl ? "تغییر تصویر" : "انتخاب تصویر"}
          </Button>
          {displayUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={clear}
              className="h-8 rounded-xl text-destructive hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
              حذف
            </Button>
          ) : null}
          {localError ? (
            <p className="text-[11px] text-destructive">{localError}</p>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handlePick(e.target.files)}
      />
    </div>
  );
};
