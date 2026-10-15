"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { adminApi } from "@/features/admin/api/admin.api";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import type { ListingVideo } from "@/features/video/api/video.types";
import { cn } from "@/lib/utils";

type StoryVideo = Pick<
  ListingVideo,
  "publicId" | "status" | "thumbnailUrl" | "title" | "durationSec"
> | null;

type AdminLandingStory = {
  id: string;
  title: string;
  videoPublicIds: string[];
  sortOrder: number;
  isActive: boolean;
  videos: StoryVideo[];
};

const STATUS_LABEL: Record<string, string> = {
  ready: "آماده",
  converting: "در حال پردازش",
  uploading: "در حال بارگذاری",
  failed: "ناموفق",
  pending_upload: "در انتظار",
};

const posterUrl = (value?: string | null) => {
  if (!value?.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return trimmed;
};

const idsOf = (item: AdminLandingStory) =>
  item.videoPublicIds?.length
    ? item.videoPublicIds
    : item.videos.map((video) => video?.publicId).filter((id): id is string => Boolean(id));

export const AdminLandingStories = () => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [clips, setClips] = useState<string[]>([]);
  const [videoBusy, setVideoBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [addingTo, setAddingTo] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin", "platform-settings", "landing-stories"],
    queryFn: async () => {
      const response = await adminApi.get<{
        updatedAt?: string;
        value?: { items?: AdminLandingStory[] };
      }>("platform-settings/landing-stories");
      return response.data;
    },
  });

  const items = query.data?.value?.items ?? [];

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "landing-stories"] });
    await queryClient.invalidateQueries({ queryKey: ["landing", "video-stories"] });
  };

  const rememberClip = (publicId: string | null) => {
    if (!publicId || clips.includes(publicId) || clips.length >= 10) return;
    setClips((current) => [...current, publicId]);
    setFormKey((value) => value + 1);
  };

  const createMutation = useMutation({
    mutationFn: async () =>
      adminApi.post("platform-settings/landing-stories", {
        title: title.trim(),
        videoPublicIds: clips,
        sortOrder: Number(sortOrder) || 0,
        isActive,
      }),
    onSuccess: async () => {
      toast.success("استوری اضافه شد");
      setTitle("");
      setClips([]);
      setFormKey((value) => value + 1);
      await refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت استوری انجام نشد");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { itemId: string; isActive?: boolean; videoPublicIds?: string[] }) =>
      adminApi.patch(`platform-settings/landing-stories/${payload.itemId}`, {
        isActive: payload.isActive,
        videoPublicIds: payload.videoPublicIds,
      }),
    onSuccess: async () => {
      setAddingTo(null);
      await refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی استوری انجام نشد");
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (itemId: string) => adminApi.remove("platform-settings/landing-stories", itemId),
    onSuccess: async () => {
      toast.success("استوری حذف شد");
      await refresh();
    },
  });

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div>
        <h3 className="font-medium">استوری بالای صفحه اصلی</h3>
        <p className="text-sm text-muted-foreground">
          هر استوری یک حلقه است و می‌تواند چند ویدیو داشته باشد. ویدیوها پشت سر هم پخش می‌شوند. چند استوری جدا هم می‌توانید بسازید. فقط از اینجا اضافه می‌شود.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,16rem)_1fr]">
        <ListingVideoUploader
          key={formKey}
          channel="general"
          basePath="/admin/videos"
          size="compact"
          title={title.trim() || "استوری"}
          onPublicIdChange={rememberClip}
          onBusyChange={setVideoBusy}
        />
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>عنوان روی حلقه</Label>
            <Input
              value={title}
              maxLength={40}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="مثلاً برداشت امسال"
            />
          </div>
          <div className="max-w-28 space-y-1">
            <Label>ترتیب</Label>
            <Input
              value={sortOrder}
              dir="ltr"
              onChange={(event) => setSortOrder(event.target.value)}
            />
          </div>
          {clips.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {clips.map((id, index) => (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800"
                >
                  ویدیو {(index + 1).toLocaleString("fa-IR")}
                  <button
                    type="button"
                    aria-label="حذف این ویدیو"
                    onClick={() => setClips((current) => current.filter((clip) => clip !== id))}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">ویدیو را بارگذاری کنید. برای ویدیوی بعدی، دوباره فایل انتخاب کنید.</p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Switch checked={isActive} onCheckedChange={setIsActive} />
            <span className="text-sm">فعال باشد</span>
            <Button
              type="button"
              disabled={
                createMutation.isPending || videoBusy || clips.length === 0 || title.trim().length === 0
              }
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              افزودن استوری
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            تا وقتی پردازش ویدیو تمام نشده، آن قسمت در صفحه اصلی دیده نمی‌شود. حداکثر ۱۰ ویدیو در هر استوری و ۸ استوری.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {query.isLoading ? (
          <p className="text-sm text-muted-foreground">در حال بارگذاری…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">هنوز استوری‌ای ثبت نشده و متن ویژه‌ها نمایش داده می‌شود.</p>
        ) : (
          items.map((item) => {
            const clipIds = idsOf(item);
            return (
              <div key={item.id} className="space-y-3 rounded-lg border p-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-40 flex-1">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {clipIds.length.toLocaleString("fa-IR")} ویدیو
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.isActive}
                      disabled={updateMutation.isPending}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({ itemId: item.id, isActive: checked })
                      }
                    />
                    <span className="text-xs text-muted-foreground">فعال</span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setAddingTo((current) => (current === item.id ? null : item.id))}
                  >
                    افزودن ویدیو
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={removeMutation.isPending}
                    onClick={() => removeMutation.mutate(item.id)}
                    aria-label="حذف استوری"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <div className="flex gap-2 overflow-x-auto">
                  {item.videos.map((video, index) => {
                    const thumb = posterUrl(video?.thumbnailUrl);
                    const status = video?.status ?? "missing";
                    const publicId = clipIds[index];
                    return (
                      <div key={publicId ?? index} className="w-24 shrink-0 space-y-1">
                        <span className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-emerald-950">
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={thumb} alt="" className="size-full object-cover" />
                          ) : (
                            <span className="flex size-full items-center justify-center text-xs font-bold text-white">
                              {(index + 1).toLocaleString("fa-IR")}
                            </span>
                          )}
                        </span>
                        <p className={cn("text-[10px]", status === "ready" ? "text-emerald-700" : "text-amber-700")}>
                          {STATUS_LABEL[status] ?? "پیدا نشد"}
                        </p>
                        {clipIds.length > 1 && publicId ? (
                          <button
                            type="button"
                            className="text-[10px] text-destructive"
                            onClick={() =>
                              updateMutation.mutate({
                                itemId: item.id,
                                videoPublicIds: clipIds.filter((id) => id !== publicId),
                              })
                            }
                          >
                            حذف ویدیو
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {addingTo === item.id ? (
                  <ListingVideoUploader
                    channel="general"
                    basePath="/admin/videos"
                    size="compact"
                    title={item.title}
                    onPublicIdChange={(publicId) => {
                      if (!publicId || clipIds.includes(publicId)) return;
                      updateMutation.mutate({
                        itemId: item.id,
                        videoPublicIds: [...clipIds, publicId],
                      });
                    }}
                  />
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
