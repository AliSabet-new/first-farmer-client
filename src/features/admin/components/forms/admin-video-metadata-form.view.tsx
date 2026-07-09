"use client";

import { useEffect, useState } from "react";
import { Archive, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { AdminTextareaField, AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { AdminContentTagPicker } from "@/features/admin/components/admin-content-tag-picker.view";
import { adminApi } from "@/features/admin/api/admin.api";
import type { ListingVideo } from "@/features/video/api/video.types";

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
  const [isPending, setIsPending] = useState(false);

  const isPublished = Boolean(video?.publishedAt);

  useEffect(() => {
    setTitle(initialTitle ?? video?.title ?? "");
    setDescription(video?.description ?? "");
    setTagIds((video?.tags ?? []).map((tag) => Number(tag.id)).filter((id) => id > 0));
  }, [video, initialTitle, publicId]);

  const save = async (options: { publish?: boolean; unpublish?: boolean }) => {
    if (!title.trim()) {
      toast.error("عنوان ویدیو الزامی است.");
      return;
    }

    setIsPending(true);
    try {
      const response = await adminApi.update<ListingVideo, Record<string, unknown>>("videos", publicId, {
        title: title.trim(),
        description: description.trim() || null,
        tagIds,
        ...(options.publish ? { published: true } : {}),
        ...(options.unpublish ? { published: false } : {}),
      });

      if (response.status === "success") {
        if (options.publish) {
          toast.success("ویدیو در صفحه /videos منتشر شد.");
        } else if (options.unpublish) {
          toast.success("ویدیو به کتابخانه برگشت — دیگر در /videos نیست.");
        } else {
          toast.success(isPublished ? "تغییرات ذخیره شد." : "در کتابخانه ذخیره شد — هنوز در /videos نیست.");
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
      <AdminTextField label="عنوان" value={title} onChange={setTitle} placeholder="عنوان نمایشی در صفحه ویدیوها" />
      <AdminTextareaField
        label="توضیحات"
        value={description}
        onChange={setDescription}
        rows={4}
        placeholder="توضیح کوتاه درباره ویدیو…"
      />
      <AdminContentTagPicker value={tagIds} onChange={setTagIds} disabled={isPending} />

      {isPublished ? (
        <div className="flex flex-col gap-2">
          <Button type="button" className="w-full gap-2" disabled={isPending} onClick={() => void save({})}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            ذخیره تغییرات
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            disabled={isPending}
            onClick={() => void save({ unpublish: true })}
          >
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Archive className="size-4" />}
            بازگشت به کتابخانه (حذف از /videos)
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Button type="button" className="w-full gap-2" disabled={isPending} onClick={() => void save({ publish: true })}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            انتشار در صفحه /videos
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
