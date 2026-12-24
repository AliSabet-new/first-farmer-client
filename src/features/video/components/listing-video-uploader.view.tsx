"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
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
import type { ListingVideo, VideoUploadChannel } from "@/features/video/api/video.types";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { hasLinkedListingVideo } from "@/features/video/utils/listing-video.utils";

type ListingVideoUploaderProps = {
  disabled?: boolean;
  channel?: VideoUploadChannel;
  /** Upload API prefix. Admin stories use `/admin/videos`. */
  basePath?: string;
  title?: string;
  /** Override the listing-form heading. */
  heading?: string;
  hint?: string;
  size?: "default" | "compact";
  initialVideo?: ListingVideo | null;
  onPublicIdChange?: (publicId: string | null) => void;
  onBusyChange?: (busy: boolean) => void;
  onReady?: () => void;
  onClearAttached?: () => void;
  /** Return false to cancel opening the file picker. */
  onBeforePick?: () => boolean;
};

export const ListingVideoUploader = ({
  disabled = false,
  channel = "general",
  basePath,
  title,
  heading = "ویدیو (اختیاری)",
  hint = "یک ویدیو اضافه کنید — پس از ثبت، روی سرور ابری فشرده و آماده پخش می‌شود",
  size = "default",
  initialVideo = null,
  onPublicIdChange,
  onBusyChange,
  onReady,
  onClearAttached,
  onBeforePick,
}: ListingVideoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const lastEmittedPublicIdRef = useRef<string | null | undefined>(undefined);
  const [dragging, setDragging] = useState(false);
  const [attachedDismissed, setAttachedDismissed] = useState(false);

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
    isFailed,
  } = useVideoUpload(channel, { basePath });

  const showingAttached = Boolean(!file && initialVideo?.publicId && !attachedDismissed);
  const activePublicId = videoPublicId ?? (showingAttached ? initialVideo?.publicId ?? null : null);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    setAttachedDismissed(false);
  }, [initialVideo?.publicId]);

  // Only emit when the publicId *value* changes — not when the parent
  // recreates an inline onPublicIdChange (that caused PATCH/notification storms).
  useEffect(() => {
    if (lastEmittedPublicIdRef.current === activePublicId) return;
    lastEmittedPublicIdRef.current = activePublicId;
    onPublicIdChange?.(activePublicId);
  }, [activePublicId, onPublicIdChange]);

  useEffect(() => {
    onBusyChange?.(isBusy);
  }, [isBusy, onBusyChange]);

  useEffect(() => {
    if (isReady) onReady?.();
  }, [isReady, onReady]);

  const openPicker = () => {
    if (disabled || isBusy) return;
    if (onBeforePick && !onBeforePick()) return;
    inputRef.current?.click();
  };

  const handlePick = async (picked: FileList | null) => {
    if (!picked?.length || disabled || isBusy) return;
    if (onBeforePick && !onBeforePick()) return;
    await startUpload(picked[0], { title: title?.trim() || undefined });
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleRetryPick = () => {
    if (disabled || isBusy) return;
    if (onBeforePick && !onBeforePick()) return;
    clear();
    // Open file picker on next tick after state clears.
    requestAnimationFrame(() => inputRef.current?.click());
  };

  const handleClearUpload = () => {
    clear();
    const nextId = showingAttached ? initialVideo?.publicId ?? null : null;
    lastEmittedPublicIdRef.current = nextId;
    onPublicIdChange?.(nextId);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClearAttached = () => {
    setAttachedDismissed(true);
    lastEmittedPublicIdRef.current = null;
    onPublicIdChange?.(null);
    onClearAttached?.();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (disabled || isBusy) return;
    if (onBeforePick && !onBeforePick()) return;
    void handlePick(event.dataTransfer.files);
  };

  const attachedHasPlayback = hasLinkedListingVideo(initialVideo);
  const attachedStatusLabel =
    initialVideo?.status === "ready"
      ? "ویدیو آماده پخش است"
      : initialVideo?.status === "converting"
        ? "در حال فشرده‌سازی ویدیو…"
        : initialVideo?.status === "uploading"
          ? "در حال آپلود…"
          : "ویدیو متصل شده";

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
  const isCompact = size === "compact";

  return (
    <div className={cn("space-y-3", isCompact && "space-y-2")}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-foreground">{heading}</p>
          {hint ? (
            <p className={cn("mt-0.5 text-xs text-muted-foreground", isCompact && "text-[11px]")}>
              {hint}
            </p>
          ) : null}
        </div>
      </div>

      {showingAttached && initialVideo ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className={cn("relative w-full bg-black", isCompact ? "aspect-[2.25/1]" : "aspect-video")}>
            {attachedHasPlayback ? (
              <ListingVideoPlayer
                video={initialVideo}
                controls
                playsInline
                poster={initialVideo.thumbnailUrl}
                className="absolute inset-0 h-full w-full"
              />
            ) : initialVideo.thumbnailUrl ? (
              <Image
                src={initialVideo.thumbnailUrl}
                alt=""
                fill
                unoptimized
                className="object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white/50">
                <Clapperboard className="size-10" />
              </div>
            )}
            {initialVideo.status === "ready" ? (
              <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                <Play className="size-3 fill-current" />
                آماده
              </span>
            ) : null}
          </div>
          <div className={cn("flex items-center justify-between gap-2 px-3", isCompact ? "py-2" : "py-2.5")}>
            <div className="min-w-0 flex-1">
              <p className={cn("truncate font-semibold", isCompact ? "text-xs" : "text-sm")}>
                {initialVideo.title ?? "ویدیو آگهی"}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{attachedStatusLabel}</p>
            </div>
            {!disabled ? (
              <button
                type="button"
                onClick={handleClearAttached}
                aria-label="حذف ویدیو"
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {!file && !showingAttached ? (
        <button
          type="button"
          disabled={disabled}
          onClick={openPicker}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed bg-primary/5 text-primary transition hover:border-primary/50 hover:bg-primary/10 disabled:opacity-60",
            isCompact ? "aspect-[2.25/1] gap-1.5 py-3" : "aspect-video gap-2",
            dragging ? "border-primary/60 bg-primary/10" : "border-primary/30",
          )}
        >
          <UploadCloud className={cn(isCompact ? "size-6" : "size-8")} />
          <span className={cn("font-semibold", isCompact ? "text-xs" : "text-sm")}>
            انتخاب یا کشیدن ویدیو
          </span>
          <span className="text-[11px] text-muted-foreground">MP4، MOV، WebM — حداکثر ۸۰ مگابایت</span>
        </button>
      ) : null}

      {file ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className={cn("relative w-full bg-black", isCompact ? "aspect-[2.25/1]" : "aspect-video")}>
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
              <Image
                src={video.thumbnailUrl}
                alt=""
                fill
                unoptimized
                className="object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white/50">
                <Clapperboard className="size-10" />
              </div>
            )}

            {overlayActive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 backdrop-blur-[1px]">
                {status === "uploading" && !disabled ? (
                  <button
                    type="button"
                    onClick={handleClearUpload}
                    aria-label="لغو آپلود"
                    className="absolute left-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-destructive"
                  >
                    <X className="size-4" />
                  </button>
                ) : null}
                <Loader2 className="size-8 animate-spin text-white" />
                <span className="text-xs font-semibold text-white">
                  {status === "uploading" ? `در حال آپلود… ${progress}%` : "در حال فشرده‌سازی…"}
                </span>
                {status === "uploading" ? (
                  <>
                    <div className="h-1.5 w-3/4 overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full rounded-full bg-white transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="flex items-center gap-1 text-[11px] text-white/85">
                      برای لغو آپلود روی
                      <span className="inline-flex size-4 items-center justify-center rounded-full bg-white/20">
                        <X className="size-2.5" />
                      </span>
                      بزنید
                    </p>
                  </>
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

          <div className={cn("flex items-center justify-between gap-2 px-3", isCompact ? "py-2" : "py-2.5")}>
            <div className="min-w-0 flex-1">
              <p className={cn("truncate font-semibold", isCompact ? "text-xs" : "text-sm")}>{file.name}</p>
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

            {!isBusy || status === "uploading" ? (
              <button
                type="button"
                onClick={handleClearUpload}
                disabled={disabled}
                aria-label={status === "uploading" ? "لغو آپلود" : "حذف ویدیو"}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"
              >
                {status === "uploading" ? <X className="size-4" /> : <Trash2 className="size-4" />}
              </button>
            ) : null}
          </div>

          {isFailed && !disabled ? (
            <div className="border-t border-border px-3 py-2">
              <button
                type="button"
                onClick={handleRetryPick}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary/10 py-2 text-xs font-bold text-primary transition hover:bg-primary/15"
              >
                <UploadCloud className="size-3.5" />
                تلاش مجدد — انتخاب ویدیوی جدید
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {showingAttached && !disabled ? (
        <button
          type="button"
          onClick={openPicker}
          className="w-full rounded-xl border border-dashed border-primary/30 bg-primary/5 py-2.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
        >
          جایگزینی با ویدیوی جدید
        </button>
      ) : null}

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
