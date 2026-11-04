"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clapperboard, Link2, Loader2, Mic2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AdminArticleEpisodePicker,
  type ArticleEpisodePickerItem,
} from "@/features/admin/components/admin-article-episode-picker.view";
import {
  AdminArticleVideoPicker,
  type ArticleVideoPickerItem,
} from "@/features/admin/components/admin-article-video-picker.view";
import { AdminSelectField, AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { adminApi } from "@/features/admin/api/admin.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { resolveVideoTusApiBase } from "@/features/video/utils/resolve-video-tus-api-base";
import {
  ApiError,
  NetworkError,
  api,
  refreshAccessToken,
} from "@/lib/api-client";
import { cn } from "@/lib/utils";

/** Matches server `adminArticleAudioUpload` maxFileSize. */
const MAX_PODCAST_AUDIO_BYTES = 80 * 1024 * 1024;

export type ArticlePodcastLinkedEpisode = {
  id: number;
  title: string;
  episodeNumber: number | null;
};

export type ArticlePodcastGroupRef = {
  id: number;
  title: string;
  slug: string;
};

export type ArticlePodcastFieldsValue = {
  episodeNumber: string;
  durationSeconds: string;
  hostName: string;
  guestName: string;
  guestTitle: string;
  podcastGroup: ArticlePodcastGroupRef | null;
  previousEpisode: ArticlePodcastLinkedEpisode | null;
  nextEpisode: ArticlePodcastLinkedEpisode | null;
  videoPublicId: string | null;
  clearAudio: boolean;
};

type AdminArticlePodcastFieldsProps = {
  articleId: number;
  audioPath: string | null;
  value: ArticlePodcastFieldsValue;
  onChange: (next: ArticlePodcastFieldsValue) => void;
  onAudioUploaded: () => void;
  onVideoSaved?: () => void;
  disabled?: boolean;
};

const toPositiveIntOrNull = (raw: string) => {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.trunc(num);
};

export const podcastFieldsToApiPayload = (value: ArticlePodcastFieldsValue) => ({
  episodeNumber: toPositiveIntOrNull(value.episodeNumber),
  durationSeconds: toPositiveIntOrNull(value.durationSeconds),
  hostName: value.hostName.trim() || null,
  guestName: value.guestName.trim() || null,
  guestTitle: value.guestTitle.trim() || null,
  podcastGroupId: value.podcastGroup?.id ?? null,
  previousEpisodeId: value.previousEpisode?.id ?? null,
  nextEpisodeId: value.nextEpisode?.id ?? null,
  videoPublicId: value.videoPublicId?.trim() || null,
  ...(value.clearAudio ? { clearAudio: true } : {}),
});

export const AdminArticlePodcastFields = ({
  articleId,
  audioPath,
  value,
  onChange,
  onAudioUploaded,
  onVideoSaved,
  disabled = false,
}: AdminArticlePodcastFieldsProps) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [linkPicker, setLinkPicker] = useState<"previous" | "next" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);

  const groupsQuery = useQuery({
    queryKey: ["admin", "podcast-groups", "picker"],
    queryFn: async () => {
      const response = await adminApi.list<ArticlePodcastGroupRef>("podcast-groups", {
        page: 0,
        limit: 100,
        sort: "sortOrder",
        order: "asc",
      });
      return response.data?.data ?? [];
    },
    staleTime: 30_000,
  });

  const groupOptions = [
    { value: "", label: "بدون گروه" },
    ...(groupsQuery.data ?? []).map((group) => ({
      value: String(group.id),
      label: group.title,
    })),
  ];

  const effectiveAudioPath = value.clearAudio ? null : audioPath;
  const audioUrl = effectiveAudioPath ? resolveStorageUrl(effectiveAudioPath) : null;

  const patch = (partial: Partial<ArticlePodcastFieldsValue>) =>
    onChange({ ...value, ...partial });

  const handleAudioPick = async (file: File | null) => {
    if (!file || disabled) return;
    if (file.size > MAX_PODCAST_AUDIO_BYTES) {
      toast.error("حجم فایل صوتی نباید بیشتر از ۸۰ مگابایت باشد");
      return;
    }

    setUploading(true);
    try {
      // Bypass Next rewrite — large bodies were truncated at the default 10MB proxy cap.
      const uploadOnce = async () => {
        const formData = new FormData();
        formData.append("audio", file);
        return fetch(
          `${resolveVideoTusApiBase()}/admin/articles/${articleId}/audio`,
          {
            method: "POST",
            body: formData,
            credentials: "include",
            cache: "no-store",
          },
        );
      };

      let res = await uploadOnce().catch(() => {
        throw new NetworkError();
      });

      if (res.status === 401) {
        const refreshResult = await refreshAccessToken();
        if (refreshResult === "ok") {
          res = await uploadOnce().catch(() => {
            throw new NetworkError();
          });
        }
      }

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new ApiError(
          res.status,
          body?.message || res.statusText || "آپلود فایل صوتی ناموفق بود",
          body,
        );
      }

      patch({ clearAudio: false });
      toast.success("فایل صوتی آپلود شد");
      onAudioUploaded();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "آپلود فایل صوتی ناموفق بود");
    } finally {
      setUploading(false);
    }
  };

  const persistVideoPublicId = async (
    videoPublicId: string | null,
    durationSeconds?: string,
  ) => {
    setSavingVideo(true);
    try {
      await api.patch(`/admin/articles/${articleId}`, {
        body: {
          videoPublicId,
          ...(durationSeconds != null && durationSeconds.trim()
            ? { durationSeconds: Number(durationSeconds) }
            : {}),
        },
      });
      onVideoSaved?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ذخیره ویدیو ناموفق بود");
      throw error;
    } finally {
      setSavingVideo(false);
    }
  };

  const handleSelectVideo = (video: ArticleVideoPickerItem) => {
    const durationSeconds =
      value.durationSeconds.trim() ||
      (video.durationSec != null && video.durationSec > 0
        ? String(Math.round(video.durationSec))
        : value.durationSeconds);

    patch({
      videoPublicId: video.publicId,
      durationSeconds,
    });
    setPickerOpen(false);

    void persistVideoPublicId(video.publicId, durationSeconds)
      .then(() => toast.success("ویدیو پادکست ذخیره شد"))
      .catch(() => undefined);
  };

  const handleClearVideo = () => {
    patch({ videoPublicId: null });
    void persistVideoPublicId(null)
      .then(() => toast.success("ویدیو حذف شد"))
      .catch(() => undefined);
  };

  const handleSelectLinked = (item: ArticleEpisodePickerItem) => {
    const linked: ArticlePodcastLinkedEpisode = {
      id: item.id,
      title: item.title,
      episodeNumber: item.episodeNumber,
    };
    if (linkPicker === "previous") patch({ previousEpisode: linked });
    if (linkPicker === "next") patch({ nextEpisode: linked });
    setLinkPicker(null);
  };

  const renderLinkedSlot = (
    kind: "previous" | "next",
    label: string,
    linked: ArticlePodcastLinkedEpisode | null,
  ) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/20 p-3">
        {linked ? (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{linked.title}</p>
            <p className="text-[11px] text-muted-foreground">
              #{linked.id}
              {linked.episodeNumber
                ? ` · قسمت ${linked.episodeNumber.toLocaleString("fa-IR")}`
                : ""}
            </p>
          </div>
        ) : (
          <p className="min-w-0 flex-1 text-sm text-muted-foreground">هنوز وصل نشده</p>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          disabled={disabled}
          onClick={() => setLinkPicker(kind)}
        >
          <Link2 className="size-3.5" />
          {linked ? "تغییر" : "انتخاب"}
        </Button>
        {linked ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            disabled={disabled}
            onClick={() =>
              patch(kind === "previous" ? { previousEpisode: null } : { nextEpisode: null })
            }
          >
            حذف
          </Button>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      <Accordion
        type="single"
        collapsible
        className="rounded-2xl border border-border/70 bg-card shadow-sm"
      >
        <AccordionItem value="podcast" className="border-none px-4">
          <AccordionTrigger type="button" className="py-4 hover:no-underline">
            <div className="flex min-w-0 flex-1 items-start gap-3 text-right">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <Mic2 className="size-4" />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground">پادکست</h3>
                <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                  قسمت را داخل یک گروه پادکست بگذارید تا سری جدا بماند. قبلی/بعدی داخل گروه خودکار
                  می‌شود؛ در صورت نیاز دستی هم قابل تنظیم است.
                </p>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="space-y-4 pb-4">
            <AdminSelectField
              label="گروه / سری پادکست"
              value={value.podcastGroup ? String(value.podcastGroup.id) : ""}
              onChange={(next) => {
                if (!next) {
                  patch({ podcastGroup: null });
                  return;
                }
                const selected = (groupsQuery.data ?? []).find(
                  (group) => String(group.id) === next,
                );
                patch({
                  podcastGroup: selected
                    ? { id: selected.id, title: selected.title, slug: selected.slug }
                    : null,
                });
              }}
              isLoading={groupsQuery.isLoading}
              options={groupOptions}
              disabled={disabled || groupsQuery.isLoading}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <AdminTextField
                label="شماره قسمت"
                value={value.episodeNumber}
                onChange={(next) => patch({ episodeNumber: next.replace(/[^\d]/g, "") })}
                placeholder="مثلاً ۱۲"
                disabled={disabled}
                dir="ltr"
              />
              <AdminTextField
                label="مدت (ثانیه)"
                value={value.durationSeconds}
                onChange={(next) => patch({ durationSeconds: next.replace(/[^\d]/g, "") })}
                placeholder="مثلاً ۱۲۶۶"
                disabled={disabled}
                dir="ltr"
              />
              <AdminTextField
                label="میزبان / گوینده"
                value={value.hostName}
                onChange={(next) => patch({ hostName: next })}
                placeholder="نام میزبان"
                disabled={disabled}
              />
              <AdminTextField
                label="مهمان"
                value={value.guestName}
                onChange={(next) => patch({ guestName: next })}
                placeholder="نام مهمان"
                disabled={disabled}
              />
              <div className="sm:col-span-2">
                <AdminTextField
                  label="عنوان/تخصص مهمان"
                  value={value.guestTitle}
                  onChange={(next) => patch({ guestTitle: next })}
                  placeholder="مثلاً متخصص حشره‌شناسی"
                  disabled={disabled}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {renderLinkedSlot("previous", "قسمت قبلی همین سری", value.previousEpisode)}
              {renderLinkedSlot("next", "قسمت بعدی همین سری", value.nextEpisode)}
            </div>

            <div className="space-y-2">
              <Label>فایل صوتی</Label>
              <div
                className={cn(
                  "flex flex-col gap-3 rounded-xl border border-dashed border-border/80 bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between",
                  disabled && "opacity-70",
                )}
              >
                <div className="min-w-0 text-sm">
                  {effectiveAudioPath ? (
                    <div className="space-y-1">
                      <p className="truncate font-medium text-foreground">
                        {effectiveAudioPath}
                      </p>
                      {audioUrl ? (
                        <audio
                          controls
                          preload="metadata"
                          className="h-8 w-full max-w-sm"
                          src={audioUrl}
                        />
                      ) : null}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">هنوز فایل صوتی تنظیم نشده است.</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-sm transition hover:bg-accent hover:text-accent-foreground",
                      (disabled || uploading) && "pointer-events-none opacity-50",
                    )}
                  >
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/flac,.mp3,.m4a,.wav,.ogg,.aac,.flac"
                      className="sr-only"
                      disabled={disabled || uploading}
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        event.target.value = "";
                        void handleAudioPick(file);
                      }}
                    />
                    {uploading ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploading ? "در حال آپلود…" : "آپلود صوت"}
                  </label>
                  {effectiveAudioPath ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1.5 text-destructive"
                      disabled={disabled || uploading}
                      onClick={() => patch({ clearAudio: true })}
                    >
                      <Trash2 className="size-3.5" />
                      حذف صوت
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>نسخه تصویری (اختیاری)</Label>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  disabled={disabled || savingVideo}
                  onClick={() => setPickerOpen(true)}
                >
                  {savingVideo ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Clapperboard className="size-3.5" />
                  )}
                  {value.videoPublicId ? "تغییر ویدیو" : "انتخاب ویدیو از آرشیو"}
                </Button>
                {value.videoPublicId ? (
                  <>
                    <Input
                      readOnly
                      dir="ltr"
                      value={value.videoPublicId}
                      className="h-8 max-w-xs text-xs"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      disabled={disabled || savingVideo}
                      onClick={handleClearVideo}
                    >
                      حذف ویدیو
                    </Button>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    بدون ویدیو — فقط حالت صوتی
                  </span>
                )}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <AdminArticleVideoPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={handleSelectVideo}
      />

      <AdminArticleEpisodePicker
        open={linkPicker != null}
        onOpenChange={(open) => {
          if (!open) setLinkPicker(null);
        }}
        excludeId={articleId}
        onSelect={handleSelectLinked}
        title={linkPicker === "next" ? "انتخاب قسمت بعدی" : "انتخاب قسمت قبلی"}
        description="فقط قسمت مرتبط از همان سری پادکست را انتخاب کنید."
      />
    </>
  );
};
