"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as tus from "tus-js-client";

import { useSocketContext } from "@/providers/socket-provider";
import {
  videoUploadDelete,
  videoUploadGet,
  videoUploadPost,
} from "@/features/video/api/video-upload-request";

import {
  VIDEO_WS_EVENTS,
  type InitVideoUploadResponse,
  type ListingVideo,
  type VideoStatus,
  type VideoStatusResponse,
  type VideoUploadChannel,
} from "@/features/video/api/video.types";
import { resolveVideoTusApiBase } from "@/features/video/utils/resolve-video-tus-api-base";
import { probeVideoDimensions } from "@/features/video/utils/probe-video-dimensions";

const MAX_VIDEO_BYTES = 80 * 1024 * 1024;
const MAX_VIDEO_MB = 80;
const VIDEO_MIME_PREFIX = "video/";

export type VideoUploadState = {
  file: File | null;
  publicId: string | null;
  progress: number;
  status: VideoStatus | "idle";
  video: ListingVideo | null;
  error: string | null;
};

const initialState: VideoUploadState = {
  file: null,
  publicId: null,
  progress: 0,
  status: "idle",
  video: null,
  error: null,
};

export const useVideoUpload = (
  channel: VideoUploadChannel = "general",
  options?: { basePath?: string },
) => {
  const basePath = options?.basePath ?? "/videos";
  const { socket } = useSocketContext();
  const uploadRef = useRef<tus.Upload | null>(null);
  /** Bumped on clear/cancel so in-flight startUpload ignores late results. */
  const uploadGenerationRef = useRef(0);
  const [state, setState] = useState<VideoUploadState>(initialState);

  const applyVideo = useCallback((video: ListingVideo) => {
    setState((prev) => ({
      ...prev,
      publicId: video.publicId,
      status: video.status,
      video,
      progress: video.status === "ready" ? 100 : prev.progress,
      error: video.status === "failed" ? "پردازش ویدیو ناموفق بود." : null,
    }));
  }, []);

  const pollStatus = useCallback(
    async (publicId: string) => {
      try {
        const res = await videoUploadGet<VideoStatusResponse>(
          basePath,
          `/${publicId}/status`,
        );
        if (res.status === "success" && res.data) {
          applyVideo(res.data);
          return res.data.status;
        }
      } catch {
        // transient — caller may retry
      }
      return null;
    },
    [applyVideo, basePath],
  );

  // Socket push when transcoding finishes (primary real-time path).
  useEffect(() => {
    const onReady = (payload: ListingVideo) => {
      setState((prev) => (prev.publicId === payload.publicId ? { ...prev, status: "ready", video: payload, progress: 100, error: null } : prev));
    };
    const onFailed = (payload: ListingVideo) => {
      setState((prev) =>
        prev.publicId === payload.publicId
          ? { ...prev, status: "failed", video: payload, error: "پردازش ویدیو ناموفق بود." }
          : prev,
      );
    };

    const unsubReady = socket.on<ListingVideo>(VIDEO_WS_EVENTS.READY, onReady);
    const unsubFailed = socket.on<ListingVideo>(VIDEO_WS_EVENTS.FAILED, onFailed);
    return () => {
      unsubReady();
      unsubFailed();
    };
  }, [socket]);

  // Status polling backstop while converting (survives server restarts).
  useEffect(() => {
    if (state.status !== "converting" || !state.publicId) return;

    let cancelled = false;
    const tick = async () => {
      if (cancelled || !state.publicId) return;
      const next = await pollStatus(state.publicId);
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
  }, [state.status, state.publicId, pollStatus]);

  const startUpload = useCallback(
    async (file: File, options?: { title?: string }) => {
      // Local abort only — our TUS proxy has no DELETE; server cleanup is via /videos/:id.
      void uploadRef.current?.abort(false).catch(() => {});
      uploadRef.current = null;
      const generation = ++uploadGenerationRef.current;
      const isCancelled = () => generation !== uploadGenerationRef.current;

      if (!file.type.startsWith(VIDEO_MIME_PREFIX)) {
        setState({ ...initialState, error: "فقط فایل ویدیویی مجاز است." });
        return;
      }
      if (file.size > MAX_VIDEO_BYTES) {
        setState({ ...initialState, error: `حداکثر حجم ویدیو ${MAX_VIDEO_MB} مگابایت است.` });
        return;
      }

      setState({
        file,
        publicId: null,
        progress: 0,
        status: "uploading",
        video: null,
        error: null,
      });

      let dimensions: { width: number; height: number } | null = null;
      try {
        dimensions = await probeVideoDimensions(file);
      } catch {
        // Server falls back to a single 480p profile if dimensions are missing.
      }

      if (isCancelled()) return;

      try {
        const init = await videoUploadPost<InitVideoUploadResponse>(
          basePath,
          "/init",
          {
            filename: file.name,
            filetype: file.type,
            size: file.size,
            title: options?.title?.trim() || file.name.replace(/\.[^.]+$/, ""),
            channel,
          },
        );

        if (isCancelled()) return;

        if (init.status !== "success" || !init.data) {
          throw new Error(init.message || "ایجاد جلسه آپلود ناموفق بود.");
        }

        const { publicId, uploadToken, chunkSize } = init.data;
        // The Arvan upload session is created server-side; the client resumes an
        // existing upload (HEAD + PATCH) against our proxy instead of POSTing a new one.
        const uploadUrl = `${resolveVideoTusApiBase()}/videos/tus/${uploadToken}`;

        setState((prev) => ({ ...prev, publicId, progress: 0, status: "uploading" }));

        await new Promise<void>((resolve, reject) => {
          const upload = new tus.Upload(file, {
            uploadUrl,
            chunkSize,
            // We manage resumption via our own token endpoint; disable URL storage.
            storeFingerprintForResuming: false,
            removeFingerprintOnSuccess: true,
            retryDelays: [0, 1_000, 3_000, 5_000, 10_000],
            metadata: {
              filename: file.name,
              filetype: file.type,
            },
            onError: (err) => reject(err),
            onProgress: (bytesSent, bytesTotal) => {
              if (isCancelled()) return;
              const pct = bytesTotal > 0 ? Math.round((bytesSent / bytesTotal) * 100) : 0;
              setState((prev) => ({ ...prev, progress: pct }));
            },
            onSuccess: () => resolve(),
          });

          uploadRef.current = upload;
          upload.start();
        });

        if (isCancelled()) return;

        uploadRef.current = null;

        const finalize = await videoUploadPost<VideoStatusResponse>(
          basePath,
          `/finalize/${publicId}`,
          dimensions ?? undefined,
        );

        if (isCancelled()) return;

        if (finalize.status !== "success") {
          throw new Error(finalize.message || "ثبت ویدیو ناموفق بود.");
        }

        setState((prev) => ({
          ...prev,
          publicId,
          status: "converting",
          progress: 100,
          video: finalize.data ?? prev.video,
        }));

        void pollStatus(publicId);
      } catch (error) {
        if (isCancelled()) return;
        uploadRef.current = null;
        const message = error instanceof Error ? error.message : "آپلود ویدیو ناموفق بود.";
        setState((prev) => ({ ...prev, status: "failed", error: message }));
      }
    },
    [basePath, channel, pollStatus],
  );

  const clear = useCallback(() => {
    uploadGenerationRef.current += 1;
    // Local abort only — terminate via DELETE /videos/:publicId below (TUS proxy has no DELETE).
    void uploadRef.current?.abort(false).catch(() => {});
    uploadRef.current = null;

    // Drop abandoned Arvan sessions so a failed/cleared upload can be retried cleanly.
    setState((prev) => {
      if (
        prev.publicId &&
        (prev.status === "converting" || prev.status === "ready" || prev.status === "failed" || prev.status === "uploading")
      ) {
        void videoUploadDelete(basePath, `/${prev.publicId}`).catch(() => {});
      }
      return initialState;
    });
  }, [basePath]);

  const retryWithFile = useCallback(
    async (file: File, options?: { title?: string }) => {
      await startUpload(file, options);
    },
    [startUpload],
  );

  return {
    ...state,
    startUpload,
    clear,
    retryWithFile,
    /** Public id to send with listing create — only after the file finished uploading. */
    videoPublicId:
      state.status === "converting" || state.status === "ready" ? state.publicId : null,
    isBusy: state.status === "uploading" || state.status === "converting",
    isReady: state.status === "ready",
    isFailed: state.status === "failed",
  };
};
