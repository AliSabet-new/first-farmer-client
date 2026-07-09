"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as tus from "tus-js-client";
import {
  CheckCircle2,
  Clapperboard,
  Loader2,
  RotateCcw,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { API_URL } from "@/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { AdminVideoMetadataForm } from "@/features/admin/components/forms/admin-video-metadata-form.view";
import { useSocketContext } from "@/providers/socket-provider";
import { adminApi } from "@/features/admin/api/admin.api";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import {
  VIDEO_WS_EVENTS,
  type InitVideoUploadResponse,
  type ListingVideo,
  type VideoStatus,
} from "@/features/video/api/video.types";
import { probeVideoDimensions } from "@/features/video/utils/probe-video-dimensions";

const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
const VIDEO_MIME_PREFIX = "video/";

type UploadPhase = "pick" | "uploading" | "converting" | "publish" | "done";
type UploadOutcome = "published" | "draft" | "skipped";

const formatBytes = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} کیلوبایت`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`;
};

const resolveApiBase = () => {
  const configured = process.env.API_SERVER_URL?.replace(/\/$/, "") ?? API_URL?.replace(/\/$/, "") ?? "";
  if (configured.startsWith("http")) return configured;
  if (typeof window !== "undefined" && configured.startsWith("/")) {
    return `${window.location.origin}${configured}`;
  }
  return configured;
};

export const useAdminVideoUpload = () => {
  const { socket } = useSocketContext();
  const uploadRef = useRef<tus.Upload | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [publicId, setPublicId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<VideoStatus | "idle">("idle");
  const [video, setVideo] = useState<ListingVideo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pollStatus = useCallback(async (targetPublicId: string) => {
    try {
      const res = await adminApi.get<ListingVideo>(`videos/${targetPublicId}/status`);
      if (res.status === "success" && res.data) {
        setVideo(res.data);
        setStatus(res.data.status);
        if (res.data.status === "ready") setProgress(100);
        return res.data.status;
      }
    } catch {
      // transient
    }
    return null;
  }, []);

  useEffect(() => {
    const onReady = (payload: ListingVideo) => {
      if (payload.publicId === publicId) {
        setVideo(payload);
        setStatus("ready");
        setProgress(100);
        setError(null);
      }
    };
    const onFailed = () => {
      if (publicId) {
        setStatus("failed");
        setError("پردازش ویدیو ناموفق بود.");
      }
    };

    const unsubReady = socket.on<ListingVideo>(VIDEO_WS_EVENTS.READY, onReady);
    const unsubFailed = socket.on<ListingVideo>(VIDEO_WS_EVENTS.FAILED, onFailed);
    return () => {
      unsubReady();
      unsubFailed();
    };
  }, [socket, publicId]);

  useEffect(() => {
    if (status !== "converting" || !publicId) return;

    let cancelled = false;
    const tick = async () => {
      if (cancelled || !publicId) return;
      const next = await pollStatus(publicId);
      if (cancelled) return;
      if (next === "converting" || next === "uploading") {
        setTimeout(tick, 5_000);
      }
    };

    const timer = setTimeout(tick, 5_000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [status, publicId, pollStatus]);

  const startUpload = useCallback(async (nextFile: File, title?: string) => {
    uploadRef.current?.abort(true);
    uploadRef.current = null;

    if (!nextFile.type.startsWith(VIDEO_MIME_PREFIX)) {
      setError("فقط فایل ویدیویی مجاز است.");
      return null;
    }
    if (nextFile.size > MAX_VIDEO_BYTES) {
      setError("حداکثر حجم ویدیو ۲۰ مگابایت است.");
      return null;
    }

    setFile(nextFile);
    setPublicId(null);
    setProgress(0);
    setStatus("uploading");
    setVideo(null);
    setError(null);

    let dimensions: { width: number; height: number } | null = null;
    try {
      dimensions = await probeVideoDimensions(nextFile);
    } catch {
      // optional
    }

    try {
      const init = await adminApi.post<NonNullable<InitVideoUploadResponse["data"]>, Record<string, unknown>>(
        "videos/init",
        {
          filename: nextFile.name,
          filetype: nextFile.type,
          size: nextFile.size,
          title: title?.trim() || nextFile.name.replace(/\.[^.]+$/, ""),
          channel: "general",
        },
      );

      if (init.status !== "success" || !init.data) {
        throw new Error(init.message || "ایجاد جلسه آپلود ناموفق بود.");
      }

      const { publicId: createdPublicId, uploadToken, chunkSize } = init.data;
      const uploadUrl = `${resolveApiBase()}/videos/tus/${uploadToken}`;

      setPublicId(createdPublicId);

      await new Promise<void>((resolve, reject) => {
        const upload = new tus.Upload(nextFile, {
          uploadUrl,
          chunkSize,
          storeFingerprintForResuming: false,
          removeFingerprintOnSuccess: true,
          retryDelays: [0, 1_000, 3_000, 5_000, 10_000],
          metadata: { filename: nextFile.name, filetype: nextFile.type },
          onError: (err) => reject(err),
          onProgress: (bytesSent, bytesTotal) => {
            const pct = bytesTotal > 0 ? Math.round((bytesSent / bytesTotal) * 100) : 0;
            setProgress(pct);
          },
          onSuccess: () => resolve(),
        });

        uploadRef.current = upload;
        upload.start();
      });

      uploadRef.current = null;

      const finalize = await adminApi.post<ListingVideo, Record<string, unknown>>(
        `videos/finalize/${createdPublicId}`,
        dimensions ?? {},
      );

      if (finalize.status !== "success") {
        throw new Error(finalize.message || "ثبت ویدیو ناموفق بود.");
      }

      setStatus("converting");
      setProgress(100);
      setVideo(finalize.data ?? null);
      void pollStatus(createdPublicId);

      return createdPublicId;
    } catch (uploadError) {
      uploadRef.current = null;
      setStatus("failed");
      setError(uploadError instanceof Error ? uploadError.message : "آپلود ویدیو ناموفق بود.");
      return null;
    }
  }, [pollStatus]);

  const clear = useCallback(() => {
    uploadRef.current?.abort(true);
    uploadRef.current = null;
    setFile(null);
    setPublicId(null);
    setProgress(0);
    setStatus("idle");
    setVideo(null);
    setError(null);
  }, []);

  return {
    file,
    publicId,
    progress,
    status,
    video,
    error,
    startUpload,
    clear,
    isBusy: status === "uploading" || status === "converting",
    isReady: status === "ready",
  };
};

function StepPill({ label, active, done }: { label: string; active: boolean; done: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        done && "border-emerald-200 bg-emerald-50 text-emerald-700",
        active && !done && "border-primary bg-primary/10 text-primary",
        !active && !done && "border-gray-200 bg-gray-50 text-gray-500",
      )}
    >
      {done ? <CheckCircle2 className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current opacity-60" />}
      {label}
    </div>
  );
}

const AdminVideoPublishForm = ({
  publicId,
  video,
  initialTitle,
  onOutcome,
}: {
  publicId: string;
  video: ListingVideo | null;
  initialTitle?: string;
  onOutcome?: (outcome: UploadOutcome) => void;
}) => {
  return (
    <div className="space-y-4 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-gray-900">ویدیو آماده است</h4>
          <p className="mt-0.5 text-xs text-muted-foreground">
            می‌توانید الان منتشر کنید یا به‌عنوان پیش‌نویس ذخیره کنید و بعداً از فهرست منتشر کنید.
          </p>
        </div>
        <Badge variant="outline" className="shrink-0 border-emerald-300 bg-white text-emerald-700">
          آماده
        </Badge>
      </div>

      {video ? (
        <div className="overflow-hidden rounded-lg border bg-black">
          <div className="aspect-video w-full">
            <ListingVideoPlayer
              video={video}
              controls
              playsInline
              poster={video.thumbnailUrl}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      ) : null}

      <AdminVideoMetadataForm
        publicId={publicId}
        video={video}
        initialTitle={initialTitle}
        showPublishChoice
        onSaved={(_video, mode) => {
          onOutcome?.(mode);
        }}
      />

      <Button type="button" variant="ghost" className="w-full text-muted-foreground" onClick={() => onOutcome?.("skipped")}>
        بعداً از فهرست منتشر می‌کنم
      </Button>
    </div>
  );
};

export const AdminVideoUploadPanel = ({ onComplete }: { onComplete?: () => void }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState("");
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const [outcome, setOutcome] = useState<UploadOutcome | null>(null);

  const { startUpload, progress, status, error, publicId, video, isBusy, isReady, clear, file } =
    useAdminVideoUpload();

  const previewUrl = useMemo(() => (pickedFile ? URL.createObjectURL(pickedFile) : null), [pickedFile]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const phase: UploadPhase = useMemo(() => {
    if (outcome) return "done";
    if (isReady && publicId) return "publish";
    if (status === "converting") return "converting";
    if (status === "uploading" || file) return "uploading";
    return "pick";
  }, [outcome, isReady, publicId, status, file]);

  const handlePick = (files: FileList | null) => {
    const next = files?.[0];
    if (!next || isBusy) return;
    setPickedFile(next);
    setOutcome(null);
  };

  const handleStartUpload = async () => {
    if (!pickedFile) {
      toast.error("ابتدا یک فایل ویدیویی انتخاب کنید.");
      return;
    }
    if (!title.trim()) {
      toast.error("عنوان ویدیو را وارد کنید.");
      return;
    }
    await startUpload(pickedFile, title);
  };

  const handleReset = () => {
    clear();
    setPickedFile(null);
    setTitle("");
    setOutcome(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleOutcome = (next: UploadOutcome) => {
    setOutcome(next);
    onComplete?.();
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm" dir="rtl">
      <div className="border-b border-gray-100 bg-gradient-to-l from-emerald-50/80 to-white px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Clapperboard className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">آپلود ویدیو جدید</h3>
            <p className="text-xs text-muted-foreground">آپلود کنید — انتشار در صفحه /videos هر زمان که آماده بودید</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <StepPill label="۱. انتخاب فایل" active={phase === "pick"} done={phase !== "pick"} />
          <StepPill
            label="۲. آپلود و پردازش"
            active={phase === "uploading" || phase === "converting"}
            done={phase === "publish" || phase === "done"}
          />
          <StepPill label="۳. تکمیل / انتشار" active={phase === "publish"} done={phase === "done"} />
        </div>
      </div>

      <div className="space-y-4 p-5">
        {phase === "done" ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-10 text-center">
            <CheckCircle2 className="size-12 text-emerald-600" />
            <div>
              <p className="font-semibold text-gray-900">
                {outcome === "published"
                  ? "ویدیو منتشر شد"
                  : outcome === "draft"
                    ? "پیش‌نویس ذخیره شد"
                    : "ویدیو آپلود شد"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {outcome === "published"
                  ? "در فهرست پایین و صفحه /videos قابل مشاهده است."
                  : "از فهرست پایین هر زمان می‌توانید ویرایش و انتشار کنید."}
              </p>
            </div>
            <Button type="button" variant="outline" className="gap-2" onClick={handleReset}>
              <RotateCcw className="size-4" />
              آپلود ویدیوی دیگر
            </Button>
          </div>
        ) : null}

        {phase !== "done" && phase !== "publish" ? (
          <>
            <AdminTextField
              label="عنوان ویدیو"
              value={title}
              onChange={setTitle}
              placeholder="مثلاً آموزش کاشت گندم"
              disabled={isBusy}
            />

            {!pickedFile && status === "idle" ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => inputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  handlePick(event.dataTransfer.files);
                }}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-12 transition-colors",
                  dragging
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-gray-200 bg-gray-50/80 hover:border-emerald-300 hover:bg-emerald-50/50",
                )}
              >
                <div className="flex size-14 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100">
                  <UploadCloud className="size-7 text-emerald-600" />
                </div>
                <span className="text-sm font-semibold text-gray-900">فایل را اینجا رها کنید یا کلیک کنید</span>
                <span className="text-xs text-muted-foreground">MP4، MOV، WebM — حداکثر ۲۰ مگابایت</span>
              </button>
            ) : null}

            {pickedFile ? (
              <div className="overflow-hidden rounded-xl border border-gray-200 bg-card">
                <div className="relative aspect-video w-full bg-black">
                  {previewUrl ? (
                    <video
                      src={previewUrl}
                      controls={!isBusy}
                      playsInline
                      preload="metadata"
                      poster={video?.thumbnailUrl ?? undefined}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white/40">
                      <Clapperboard className="size-12" />
                    </div>
                  )}

                  {isBusy ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-[2px]">
                      <Loader2 className="size-9 animate-spin text-white" />
                      <p className="text-sm font-medium text-white">
                        {status === "uploading" ? `در حال آپلود… ${progress}%` : "در حال فشرده‌سازی روی سرور…"}
                      </p>
                      {status === "uploading" ? (
                        <div className="h-2 w-4/5 max-w-xs overflow-hidden rounded-full bg-white/20">
                          <div
                            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{pickedFile.name}</p>
                    <p className="text-xs text-muted-foreground">{formatBytes(pickedFile.size)}</p>
                  </div>
                  {!isBusy ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPickedFile(null);
                        if (inputRef.current) inputRef.current.value = "";
                      }}
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                      aria-label="حذف فایل"
                    >
                      <X className="size-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            ) : null}

            {pickedFile && status === "idle" ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" className="gap-2" onClick={() => void handleStartUpload()}>
                  <UploadCloud className="size-4" />
                  شروع آپلود
                </Button>
                <Button type="button" variant="outline" onClick={handleReset}>
                  انصراف
                </Button>
              </div>
            ) : null}

            {status === "failed" ? (
              <Button type="button" variant="outline" className="gap-2" onClick={handleReset}>
                <RotateCcw className="size-4" />
                تلاش مجدد
              </Button>
            ) : null}
          </>
        ) : null}

        {phase === "publish" && publicId ? (
          <AdminVideoPublishForm
            publicId={publicId}
            video={video}
            initialTitle={title}
            onOutcome={handleOutcome}
          />
        ) : null}

        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(event) => handlePick(event.target.files)}
        />
      </div>
    </div>
  );
};
