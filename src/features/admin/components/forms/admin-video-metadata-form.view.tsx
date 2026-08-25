"use client";

import { useEffect, useState } from "react";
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

  const isScheduled = isAdminListingScheduled(video?.publishedAt);
  const hasPublishTime = Boolean(video?.publishedAt);

  useEffect(() => {
    setTitle(initialTitle ?? video?.title ?? "");
    setDescription(video?.description ?? "");
    setTagIds((video?.tags ?? []).map((tag) => Number(tag.id)).filter((id) => id > 0));
    setPublishedAt(toIsoStringOrEmpty(video?.publishedAt));
  }, [video, initialTitle, publicId]);

  const save = async (options: { publish?: boolean; unpublish?: boolean }) => {
    if (!title.trim()) {
      toast.error("عنوان ویدیو الزامی است.");
      return;
    }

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
        // Empty picker = publish immediately; future = scheduled go-live.
        body.publishedAt = publishedAt.trim() || new Date().toISOString();
      } else if (hasPublishTime) {
        // Editing an already published/scheduled video — keep or update go-live time.
        body.publishedAt = publishedAt.trim() || video?.publishedAt || new Date().toISOString();
      }

      const response = await adminApi.update<ListingVideo, Record<string, unknown>>("videos", publicId, body);

      if (response.status === "success") {
        if (options.unpublish) {
          toast.success("ویدیو به کتابخانه برگشت.");
        } else if (options.publish) {
          const goLive = publishedAt.trim() ? new Date(publishedAt) : new Date();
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
          onChange={setPublishedAt}
          onClear={() => setPublishedAt("")}
        />
        <p className="text-xs text-muted-foreground">
          خالی = انتشار فوری. با زمان آینده، ویدیو تا آن لحظه در صفحه ویدیوها دیده نمی‌شود.
        </p>
      </div>

      {hasPublishTime ? (
        <div className="flex flex-col gap-2">
          <Button type="button" className="w-full gap-2" disabled={isPending} onClick={() => void save({})}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {isScheduled ? "ذخیره زمان‌بندی" : "ذخیره تغییرات"}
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
            {publishedAt.trim() && new Date(publishedAt).getTime() > Date.now()
              ? "زمان‌بندی انتشار"
              : "انتشار ویدیو"}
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
