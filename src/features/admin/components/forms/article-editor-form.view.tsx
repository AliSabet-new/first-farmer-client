"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AdminArticlePodcastFields,
  podcastFieldsToApiPayload,
  type ArticlePodcastFieldsValue,
} from "@/features/admin/components/admin-article-podcast-fields.view";
import { AdminContentTagPicker } from "@/features/admin/components/admin-content-tag-picker.view";
import {
  AdminSelectField,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { ARTICLE_BLOG_PRIORITY_OPTIONS } from "@/features/articles/article-priority.constants";
import { cn } from "@/lib/utils";

const AdminRichTextEditor = dynamic(
  () =>
    import("@/features/admin/components/admin-ckeditor.view").then(
      (module) => module.AdminRichTextEditor,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[480px] items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
        در حال بارگذاری ویرایشگر…
      </div>
    ),
  },
);

type ContentTagOption = { id: number; name: string; slug: string };

type ArticleEditorFormProps = {
  record: Record<string, unknown>;
  isPending: boolean;
  onSave: (body: Record<string, unknown>) => void;
  onAudioUploaded?: () => void;
};

const readTagIds = (record: Record<string, unknown>) =>
  Array.isArray(record.tags)
    ? (record.tags as ContentTagOption[]).map((tag) => Number(tag.id)).filter((id) => id > 0)
    : [];

const readLinkedEpisode = (value: unknown): ArticlePodcastFieldsValue["previousEpisode"] => {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = Number(row.id);
  if (!Number.isFinite(id) || id <= 0) return null;
  return {
    id,
    title: typeof row.title === "string" && row.title.trim() ? row.title.trim() : `مقاله ${id}`,
    episodeNumber:
      row.episodeNumber != null && Number(row.episodeNumber) > 0
        ? Math.trunc(Number(row.episodeNumber))
        : null,
  };
};

const readPodcastGroup = (record: Record<string, unknown>): ArticlePodcastFieldsValue["podcastGroup"] => {
  const nested = record.podcastGroup;
  if (nested && typeof nested === "object") {
    const row = nested as Record<string, unknown>;
    const id = Number(row.id);
    if (Number.isFinite(id) && id > 0) {
      return {
        id,
        title: typeof row.title === "string" && row.title.trim() ? row.title.trim() : `گروه ${id}`,
        slug: typeof row.slug === "string" ? row.slug : "",
      };
    }
  }
  const id = Number(record.podcastGroupId);
  if (!Number.isFinite(id) || id <= 0) return null;
  return { id, title: `گروه ${id}`, slug: "" };
};

const readPodcastFields = (record: Record<string, unknown>): ArticlePodcastFieldsValue => ({
  episodeNumber:
    record.episodeNumber != null && Number(record.episodeNumber) > 0
      ? String(record.episodeNumber)
      : "",
  durationSeconds:
    record.durationSeconds != null && Number(record.durationSeconds) > 0
      ? String(record.durationSeconds)
      : "",
  hostName: typeof record.hostName === "string" ? record.hostName : "",
  guestName: typeof record.guestName === "string" ? record.guestName : "",
  guestTitle: typeof record.guestTitle === "string" ? record.guestTitle : "",
  podcastGroup: readPodcastGroup(record),
  previousEpisode: readLinkedEpisode(record.previousEpisode),
  nextEpisode: readLinkedEpisode(record.nextEpisode),
  videoPublicId:
    typeof record.videoPublicId === "string" && record.videoPublicId.trim()
      ? record.videoPublicId.trim()
      : null,
  clearAudio: false,
});

export const ArticleEditorForm = ({
  record,
  isPending,
  onSave,
  onAudioUploaded,
}: ArticleEditorFormProps) => {
  const hydratedRecordIdRef = useRef<number | null>(null);
  const [body, setBody] = useState(String(record.body ?? ""));
  const [status, setStatus] = useState(String(record.status ?? "DRAFT"));
  const [blogPriority, setBlogPriority] = useState(
    record.blogPriority != null && Number(record.blogPriority) >= 1 ? String(record.blogPriority) : "",
  );
  const [tagIds, setTagIds] = useState<number[]>(() => readTagIds(record));
  const [podcast, setPodcast] = useState<ArticlePodcastFieldsValue>(() => readPodcastFields(record));

  const articleId = Number(record.id);
  const audioPath =
    typeof record.audioPath === "string" && record.audioPath.trim() ? record.audioPath.trim() : null;

  useEffect(() => {
    const recordId = Number(record.id);
    if (!Number.isFinite(recordId) || recordId <= 0) return;
    if (hydratedRecordIdRef.current === recordId) {
      // Keep local podcast edits (esp. selected video) across audio-upload refetches.
      const hasAudio =
        typeof record.audioPath === "string" && Boolean(record.audioPath.trim());
      setPodcast((prev) => ({
        ...prev,
        clearAudio: hasAudio ? prev.clearAudio : false,
      }));
      return;
    }
    hydratedRecordIdRef.current = recordId;

    setBody(String(record.body ?? ""));
    setStatus(String(record.status ?? "DRAFT"));
    setBlogPriority(record.blogPriority != null && Number(record.blogPriority) >= 1 ? String(record.blogPriority) : "");
    setTagIds(readTagIds(record));
    setPodcast(readPodcastFields(record));
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedBody = body.trim();
    if (trimmedBody.length < 10) {
      toast.error("متن مقاله باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }

    onSave({
      body: trimmedBody,
      status,
      tagIds,
      blogPriority: blogPriority && Number(blogPriority) >= 1 ? Number(blogPriority) : null,
      ...podcastFieldsToApiPayload(podcast),
    });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="sticky top-0 z-20 -mx-1 rounded-2xl border border-border/70 bg-background/95 px-4 py-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="w-full sm:w-52">
            <AdminSelectField
              label="وضعیت انتشار"
              value={status}
              onChange={(value) => setStatus(value ?? "DRAFT")}
              options={[...CONTENT_STATUS_OPTIONS]}
              disabled={isPending}
            />
          </div>

          <div className="w-full sm:w-64">
            <AdminSelectField
              label="نوع مطلب"
              value={blogPriority}
              onChange={(value) => setBlogPriority(value ?? "")}
              options={[...ARTICLE_BLOG_PRIORITY_OPTIONS]}
              disabled={isPending}
            />
          </div>

          <Button type="submit" className="gap-2 shadow-sm" disabled={isPending || !body.trim()}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {isPending ? "در حال ذخیره..." : "ذخیره مقاله"}
          </Button>
        </div>
      </div>

      <AdminContentTagPicker
        variant="card"
        value={tagIds}
        onChange={setTagIds}
        disabled={isPending}
      />

      {Number.isFinite(articleId) && articleId > 0 ? (
        <AdminArticlePodcastFields
          articleId={articleId}
          audioPath={audioPath}
          value={podcast}
          onChange={setPodcast}
          onAudioUploaded={() => onAudioUploaded?.()}
          onVideoSaved={() => onAudioUploaded?.()}
          disabled={isPending}
        />
      ) : null}

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-3 px-1">
          <div>
            <h3 className="text-sm font-semibold text-foreground">متن مقاله</h3>
            <p className="text-xs text-muted-foreground">
              برای پادکست، همین متن به‌عنوان «خلاصه علمی» زیر پلیر نشان داده می‌شود
            </p>
          </div>
        </div>

        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm",
            isPending && "pointer-events-none opacity-70",
          )}
        >
          <AdminRichTextEditor
            value={body}
            onChange={setBody}
            disabled={isPending}
            minHeightClassName="min-h-[480px]"
          />
        </div>
      </section>
    </form>
  );
};
