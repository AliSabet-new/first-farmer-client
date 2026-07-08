"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Clapperboard,
  Loader2,
  Play,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useVideoUpload } from "@/features/video/api/use-video-upload";
import type { VideoUploadChannel } from "@/features/video/api/video.types";

type ListingVideoUploaderProps = {
  disabled?: boolean;
  /** Arvan VOD channel: ads → advertisement, products → products, default general. */
  channel?: VideoUploadChannel;
  title?: string;
  onPublicIdChange?: (publicId: string | null) => void;
  onBusyChange?: (busy: boolean) => void;
  onReady?: () => void;
};

export const ListingVideoUploader = ({
  disabled = false,
  channel = "general",
  title,
  onPublicIdChange,
  onBusyChange,
  onReady,
}: ListingVideoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const {
    file,
    progress,
    status,
    video,
    error,
    startUpload,
    clear,
    videoPublicId,
    isBusy,
    isReady,
  } = useVideoUpload(channel);

  // Local object-URL preview of the picked file (instant, no upload needed).
  // Derived during render, so no setState-in-effect is needed.
  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  // Revoke the object URL when it changes or the component unmounts.
  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    onPublicIdChange?.(videoPublicId);
  }, [videoPublicId, onPublicIdChange]);

  useEffect(() => {
    onBusyChange?.(isBusy);
  }, [isBusy, onBusyChange]);

  useEffect(() => {
    if (isReady) onReady?.();
  }, [isReady, onReady]);

  const handlePick = async (picked: FileList | null) => {
    if (!picked?.length || disabled || isBusy) return;
    await startUpload(picked[0], { title: title?.trim() || undefined });
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClear = () => {
    clear();
    onPublicIdChange?.(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (disabled || isBusy) return;
    void handlePick(event.dataTransfer.files);
  };

  const statusLabel =
    status === "uploading"
      ? `در حال آپلود… ${progress}%`
      : status === "converting"
        ? "در حال فشرده‌سازی ویدیو…"
        : status === "ready"
          ? "ویدیو آماده پخش است"
          : status === "failed"
            ? "آپلود ناموفق"
            : null;

  const overlayActive = status === "uploading" || status === "converting";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-foreground">ویدیو (اختیاری)</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            یک ویدیو اضافه کنید — پس از ثبت، روی سرور ابری فشرده و آماده پخش
            می‌شود
          </p>
        </div>
      </div>

      {!file ? (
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
            "flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-primary/5 text-primary transition hover:border-primary/50 hover:bg-primary/10 disabled:opacity-60",
            dragging ? "border-primary/60 bg-primary/10" : "border-primary/30",
          )}
        >
          <UploadCloud className="size-8" />
          <span className="text-sm font-semibold">انتخاب یا کشیدن ویدیو</span>
          <span className="text-[11px] text-muted-foreground">
            MP4، MOV، WebM — حداکثر ۲۰ مگابایت
          </span>
        </button>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="relative aspect-video w-full bg-black">
            {previewUrl ? (
              <video
                src={previewUrl}
                controls={!overlayActive}
                playsInline
                preload="metadata"
                poster={video?.thumbnailUrl ?? undefined}
                className="h-full w-full object-contain"
              />
            ) : video?.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={video.thumbnailUrl}
                alt=""
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white/50">
                <Clapperboard className="size-10" />
              </div>
            )}

            {overlayActive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 backdrop-blur-[1px]">
                <Loader2 className="size-8 animate-spin text-white" />
                <span className="text-xs font-semibold text-white">
                  {status === "uploading"
                    ? `در حال آپلود… ${progress}%`
                    : "در حال فشرده‌سازی…"}
                </span>
                {status === "uploading" ? (
                  <div className="h-1.5 w-3/4 overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            {isReady ? (
              <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                <Play className="size-3 fill-current" />
                آماده
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{file.name}</p>
              {statusLabel ? (
                <p
                  className={cn(
                    "mt-0.5 flex items-center gap-1 text-xs",
                    status === "failed"
                      ? "text-destructive"
                      : isReady
                        ? "text-primary"
                        : "text-muted-foreground",
                  )}
                >
                  {isBusy ? <Loader2 className="size-3 animate-spin" /> : null}
                  {isReady ? <CheckCircle2 className="size-3" /> : null}
                  {statusLabel}
                </p>
              ) : null}
            </div>

            {!isBusy ? (
              <button
                type="button"
                onClick={handleClear}
                disabled={disabled}
                aria-label="حذف ویدیو"
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        disabled={disabled || isBusy}
        onChange={(event) => void handlePick(event.target.files)}
      />

      {error ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
          <X className="size-3.5" />
          {error}
        </p>
      ) : null}
    </div>
  );
};
