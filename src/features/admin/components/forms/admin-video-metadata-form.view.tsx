"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PersianDateTimePicker } from "@/components/persian-datetime-picker/persian-datetime-picker.view";
import { AdminTextareaField, AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { AdminContentTagPicker } from "@/features/admin/components/admin-content-tag-picker.view";
import {
  isAdminListingScheduled,
} from "@/features/admin/utils/admin-listing-publish.utils";
import { adminApi } from "@/features/admin/api/admin.api";
import type { ListingVideo } from "@/features/video/api/video.types";

const toIsoStringOrEmpty = (value?: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
};

const isFutureIso = (iso: string) => {
  const date = new Date(iso);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
};

type AdminVideoMetadataFormProps = {
  publicId: string;
  video?: ListingVideo | null;
  initialTitle?: string;
  onSaved?: () => void;
};

export const AdminVideoMetadataForm = ({
  publicId,
  video,
  initialTitle,
  onSaved,
}: AdminVideoMetadataFormProps) => {
  const [title, setTitle] = useState(initialTitle ?? video?.title ?? "");
  const [description, setDescription] = useState(video?.description ?? "");
  const [tagIds, setTagIds] = useState<number[]>([]);
  const [publishedAt, setPublishedAt] = useState(toIsoStringOrEmpty(video?.publishedAt));
  const [isPending, setIsPending] = useState(false);
  /** Keep latest value for save — avoids stale empty publish after datetime confirm click-through. */
  const publishedAtRef = useRef(publishedAt);
  /** Ignore accidental publish clicks for a short window after confirming the datetime drawer. */
  const blockPublishUntilRef = useRef(0);

  const isScheduled = isAdminListingScheduled(video?.publishedAt);
  const hasPublishTime = Boolean(video?.publishedAt);
  const draftHasFuturePublish = isFutureIso(publishedAt);

  useEffect(() => {
    const nextPublishedAt = toIsoStringOrEmpty(video?.publishedAt);
    setTitle(initialTitle ?? video?.title ?? "");
    setDescription(video?.description ?? "");
    setTagIds((video?.tags ?? []).map((tag) => Number(tag.id)).filter((id) => id > 0));
    setPublishedAt(nextPublishedAt);
    publishedAtRef.current = nextPublishedAt;
  }, [video, initialTitle, publicId]);

  const updatePublishedAt = (iso: string) => {
    publishedAtRef.current = iso;
    setPublishedAt(iso);
    // Confirming the nested datetime sheet can click-through onto "انتشار ویدیو".
    blockPublishUntilRef.current = Date.now() + 400;
  };

  const save = async (options: { publish?: boolean; unpublish?: boolean }) => {
    if (!title.trim()) {
      toast.error("عنوان ویدیو الزامی است.");
      return;
    }

    if (options.publish && Date.now() < blockPublishUntilRef.current) {
      return;
    }

    const selectedPublishedAt = publishedAtRef.current.trim();

    setIsPending(true);
    try {
      const body: Record<string, unknown> = {
        title: title.trim(),
        description: description.trim() || null,
        tagIds,
      };

      if (options.unpublish) {
        body.published = false;
        body.publishedAt = null;
      } else if (options.publish) {
        body.published = true;
        // Future picker value = schedule; empty = publish immediately.
        // Never fall back to "now" when a future time was just chosen (ref is sync).
        body.publishedAt = selectedPublishedAt || new Date().toISOString();
      } else if (hasPublishTime) {
        // Editing an already published/scheduled video — keep or update go-live time.
        if (selectedPublishedAt) {
          body.publishedAt = selectedPublishedAt;
        } else if (video?.publishedAt) {
          body.publishedAt = video.publishedAt;
        }
      }

      const response = await adminApi.update<ListingVideo, Record<string, unknown>>("videos", publicId, body);

      if (response.status === "success") {
        if (options.unpublish) {
          toast.success("ویدیو به کتابخانه برگشت.");
        } else if (options.publish) {
          const goLive = selectedPublishedAt ? new Date(selectedPublishedAt) : new Date();
          const scheduled = goLive.getTime() > Date.now();
          toast.success(scheduled ? "ویدیو زمان‌بندی شد و در زمان مشخص منتشر می‌شود." : "ویدیو منتشر شد.");
        } else {
          toast.success(hasPublishTime ? "تغییرات ذخیره شد." : "در کتابخانه ذخیره شد — هنوز منتشر نشده.");
        }
        onSaved?.();
      } else {
        toast.error(response.message || "ذخیره ویدیو ناموفق بود.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ذخیره ویدیو ناموفق بود.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <AdminTextField label="عنوان" value={title} onChange={setTitle} placeholder="عنوان نمایشی ویدیو" />
      <AdminTextareaField
        label="توضیحات"
        value={description}
        onChange={setDescription}
        rows={4}
        placeholder="توضیح کوتاه درباره ویدیو…"
      />
      <AdminContentTagPicker value={tagIds} onChange={setTagIds} disabled={isPending} />

      <div className="space-y-1">
        <PersianDateTimePicker
          label="زمان انتشار در سایت"
          value={publishedAt || null}
          onChange={updatePublishedAt}
          onClear={() => updatePublishedAt("")}
        />
        <p className="text-xs text-muted-foreground">
          خالی = انتشار فوری با دکمه انتشار. با زمان آینده، ویدیو فقط زمان‌بندی می‌شود و تا آن لحظه در
          صفحه ویدیوها دیده نمی‌شود.
        </p>
      </div>

      {hasPublishTime ? (
        <div className="flex flex-col gap-2">
          <Button type="button" className="w-full gap-2" disabled={isPending} onClick={() => void save({})}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {isScheduled || draftHasFuturePublish ? "ذخیره زمان‌بندی" : "ذخیره تغییرات"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            disabled={isPending}
            onClick={() => void save({ unpublish: true })}
          >
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Archive className="size-4" />}
            بازگشت به کتابخانه (لغو انتشار)
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Button type="button" className="w-full gap-2" disabled={isPending} onClick={() => void save({ publish: true })}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {draftHasFuturePublish ? "زمان‌بندی انتشار" : "انتشار ویدیو"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            disabled={isPending}
            onClick={() => void save({})}
          >
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Archive className="size-4" />}
            ذخیره در کتابخانه (بدون انتشار)
          </Button>
        </div>
      )}
    </div>
  );
};
