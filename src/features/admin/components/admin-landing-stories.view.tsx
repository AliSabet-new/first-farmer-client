"use client";

import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ImagePlus, Link2, Loader2, MessageSquareText, Save, Trash2, Undo2, Video } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  STORY_ATTACHMENT_OPTIONS,
  type StoryAttachmentKind,
  type StoryLinkDraft,
} from "@/features/admin/components/admin-story-attachment.view";
import {
  AdminStoryClipEditor,
  storyClipPayload,
  type StoryClipDraft,
} from "@/features/admin/components/admin-story-clip-editor.view";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import type { ListingVideo } from "@/features/video/api/video.types";
import { apiForm } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const MAX_CLIPS = 10;
const STORIES_QUERY_KEY = ["admin", "platform-settings", "landing-stories"] as const;

type StoryVideo = Pick<
  ListingVideo,
  "publicId" | "status" | "thumbnailUrl" | "title" | "durationSec"
> | null;

type ServerLinkCard = Omit<StoryLinkDraft, "unavailable">;

type AdminStoryClip = (
  | { kind: "video"; videoPublicId: string; video?: StoryVideo }
  | { kind: "image"; imageUrl: string; durationSec?: number }
) & {
  caption?: string | null;
  links?: Array<{ kind: StoryAttachmentKind; id: number }>;
  linkCards?: Array<{ kind: StoryAttachmentKind; id: number; card: ServerLinkCard | null }>;
};

type AdminLandingStory = {
  id: string;
  title: string;
  linkUrl?: string | null;
  clips?: AdminStoryClip[];
  videoPublicIds?: string[];
  sortOrder: number;
  isActive: boolean;
  videos?: StoryVideo[];
};

type ClipPayload = ReturnType<typeof storyClipPayload>;

const toFa = (value: number) => value.toLocaleString("fa-IR");

const kindLabel = (kind: StoryAttachmentKind) =>
  STORY_ATTACHMENT_OPTIONS.find((option) => option.value === kind)?.label ?? "";

const linkDraft = (entry: { kind: StoryAttachmentKind; id: number; card?: ServerLinkCard | null }): StoryLinkDraft =>
  entry.card
    ? { ...entry.card, kind: entry.kind, id: entry.id }
    : {
        kind: entry.kind,
        id: entry.id,
        title: `${kindLabel(entry.kind)} #${toFa(entry.id)}`,
        label: kindLabel(entry.kind),
        href: "",
        imageUrl: null,
        subtitle: null,
        unavailable: true,
      };

const draftsOf = (item: AdminLandingStory): StoryClipDraft[] => {
  const clips: AdminStoryClip[] = item.clips?.length
    ? item.clips
    : (item.videoPublicIds ?? []).map((videoPublicId, index) => ({
        kind: "video" as const,
        videoPublicId,
        video: item.videos?.[index] ?? null,
      }));
  return clips.map((clip) => {
    const links = (clip.linkCards ?? clip.links ?? []).map(linkDraft);
    const extras = { caption: clip.caption ?? "", links };
    return clip.kind === "image"
      ? { kind: "image" as const, imageUrl: clip.imageUrl, ...extras }
      : {
          kind: "video" as const,
          videoPublicId: clip.videoPublicId,
          poster: clip.video?.thumbnailUrl ?? null,
          status: clip.video?.status ?? "missing",
          ...extras,
        };
  });
};

const signature = (clips: StoryClipDraft[]) => JSON.stringify(clips.map(storyClipPayload));

const uploadStoryImage = async (file: File) => {
  const formData = new FormData();
  formData.append("image", file);
  const response = await apiForm.post<{ data?: string }>("/admin/platform-settings/media", { body: formData });
  const link = typeof response.data === "string" ? response.data.trim() : "";
  if (!link) throw new Error("لینک تصویر برنگشت.");
  return link;
};

const StoryImageButton = ({
  disabled,
  onUploaded,
  size = "default",
}: {
  disabled?: boolean;
  onUploaded: (url: string) => void;
  size?: "default" | "sm";
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Button
        type="button"
        size={size}
        variant="outline"
        disabled={disabled || busy}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
        افزودن تصویر
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setBusy(true);
          try {
            onUploaded(await uploadStoryImage(file));
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "آپلود تصویر انجام نشد");
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
};

const emptyClip = (base: { kind: "video"; videoPublicId: string } | { kind: "image"; imageUrl: string }): StoryClipDraft =>
  ({ ...base, caption: "", links: [] }) as StoryClipDraft;

type StoryRowProps = {
  item: AdminLandingStory;
  saving: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (payload: { isActive?: boolean; clips?: ClipPayload[]; linkUrl?: string | null }) => Promise<unknown>;
  onRemove: () => void;
};

const StoryRow = ({ item, saving, open, onOpenChange, onUpdate, onRemove }: StoryRowProps) => {
  const initial = useMemo(() => draftsOf(item), [item]);
  const [drafts, setDrafts] = useState<StoryClipDraft[]>(initial);
  const [addingVideo, setAddingVideo] = useState(false);
  const dirty = signature(drafts) !== signature(initial);
  const captionCount = drafts.filter((clip) => clip.caption.trim()).length;
  const linkCount = drafts.reduce((total, clip) => total + clip.links.length, 0);

  const saveWith = (clips: StoryClipDraft[]) => onUpdate({ clips: clips.map(storyClipPayload) });

  const appendClip = (clip: StoryClipDraft) => {
    if (drafts.length >= MAX_CLIPS) {
      toast.error("حداکثر ۱۰ بخش در هر استوری");
      return;
    }
    const next = [...drafts, clip];
    setDrafts(next);
    onOpenChange(true);
    void saveWith(next);
  };

  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card", dirty && "border-amber-300")}>
      <div className="flex flex-wrap items-center gap-3 p-3">
        <button
          type="button"
          onClick={() => onOpenChange(!open)}
          className="flex min-w-48 flex-1 items-center gap-3 text-start"
          aria-expanded={open}
        >
          <span className="flex -space-x-3 space-x-reverse">
            {drafts.slice(0, 3).map((clip, index) => {
              const thumb = clip.kind === "image" ? clip.imageUrl : clip.poster;
              return (
                <span
                  key={index}
                  className="block size-11 overflow-hidden rounded-full border-2 border-background bg-emerald-900"
                >
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb.startsWith("//") ? `https:${thumb}` : thumb} alt="" className="size-full object-cover" />
                  ) : null}
                </span>
              );
            })}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">{item.title}</span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
              <span>{toFa(drafts.length)} بخش</span>
              <span className="inline-flex items-center gap-1">
                <MessageSquareText className="size-3" />
                {toFa(captionCount)} توضیح
              </span>
              <span className="inline-flex items-center gap-1">
                <Link2 className="size-3" />
                {toFa(linkCount)} مورد متصل
              </span>
              {dirty ? <span className="font-bold text-amber-700">تغییرات ذخیره نشده</span> : null}
            </span>
          </span>
          <ChevronDown className={cn("ms-auto size-4 shrink-0 text-muted-foreground transition", open && "rotate-180")} />
        </button>
        <div className="flex items-center gap-2">
          <Switch
            checked={item.isActive}
            disabled={saving}
            onCheckedChange={(checked) => void onUpdate({ isActive: checked })}
          />
          <span className="text-xs text-muted-foreground">فعال</span>
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={saving}
          onClick={onRemove}
          aria-label="حذف استوری"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      {open ? (
        <div className="space-y-4 border-t bg-muted/20 p-3">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1 space-y-1">
              <Label className="text-xs text-muted-foreground">لینک «ادامه» برای بخش‌هایی که مورد متصل ندارند (اختیاری)</Label>
              <Input
                key={`${item.id}-${item.linkUrl ?? ""}`}
                defaultValue={item.linkUrl ?? ""}
                dir="ltr"
                placeholder="/special-sales"
                onBlur={(event) => {
                  const next = event.target.value.trim();
                  if (next === (item.linkUrl?.trim() ?? "")) return;
                  void onUpdate({ linkUrl: next || null });
                }}
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={drafts.length >= MAX_CLIPS}
              onClick={() => setAddingVideo((value) => !value)}
            >
              <Video className="size-4" />
              افزودن ویدیو
            </Button>
            <StoryImageButton
              size="sm"
              disabled={saving || drafts.length >= MAX_CLIPS}
              onUploaded={(imageUrl) => appendClip(emptyClip({ kind: "image", imageUrl }))}
            />
          </div>

          {addingVideo ? (
            <div className="max-w-xs">
              <ListingVideoUploader
                channel="general"
                basePath="/admin/videos"
                size="compact"
                title={item.title}
                onPublicIdChange={(publicId) => {
                  if (!publicId) return;
                  if (drafts.some((clip) => clip.kind === "video" && clip.videoPublicId === publicId)) return;
                  setAddingVideo(false);
                  appendClip(emptyClip({ kind: "video", videoPublicId: publicId }));
                }}
              />
            </div>
          ) : null}

          <AdminStoryClipEditor
            title={item.title}
            clips={drafts}
            linkUrl={item.linkUrl}
            disabled={saving}
            onChange={setDrafts}
          />

          {dirty ? (
            <div className="sticky bottom-2 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 shadow-sm">
              <span className="text-xs font-medium text-amber-900">تغییرات این استوری هنوز ذخیره نشده.</span>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="ghost" disabled={saving} onClick={() => setDrafts(initial)}>
                  <Undo2 className="size-4" />
                  برگرداندن
                </Button>
                <Button type="button" size="sm" disabled={saving} onClick={() => void saveWith(drafts)}>
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  ذخیرهٔ تغییرات
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export const AdminLandingStories = () => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [clips, setClips] = useState<StoryClipDraft[]>([]);
  const [videoBusy, setVideoBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: STORIES_QUERY_KEY,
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
    await queryClient.invalidateQueries({ queryKey: STORIES_QUERY_KEY });
    await queryClient.invalidateQueries({ queryKey: ["landing", "video-stories"] });
  };

  const appendNewClip = (clip: StoryClipDraft) => {
    setClips((current) => (current.length >= MAX_CLIPS ? current : [...current, clip]));
  };

  const createMutation = useMutation({
    mutationFn: async () =>
      adminApi.post("platform-settings/landing-stories", {
        title: title.trim(),
        clips: clips.map(storyClipPayload),
        linkUrl: linkUrl.trim() || null,
        sortOrder: Number(sortOrder) || 0,
        isActive,
      }),
    onSuccess: async () => {
      toast.success("استوری اضافه شد");
      setTitle("");
      setLinkUrl("");
      setClips([]);
      setFormKey((value) => value + 1);
      await refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت استوری انجام نشد");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      itemId,
      ...payload
    }: {
      itemId: string;
      isActive?: boolean;
      clips?: ClipPayload[];
      linkUrl?: string | null;
    }) => adminApi.patch(`platform-settings/landing-stories/${itemId}`, payload),
    onMutate: ({ itemId }) => setSavingId(itemId),
    onSuccess: async (_data, variables) => {
      if (variables.clips) toast.success("استوری ذخیره شد");
      await refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی استوری انجام نشد");
    },
    onSettled: () => setSavingId(null),
  });

  const removeMutation = useMutation({
    mutationFn: async (itemId: string) => adminApi.remove("platform-settings/landing-stories", itemId),
    onSuccess: async () => {
      toast.success("استوری حذف شد");
      await refresh();
    },
  });

  return (
    <div className="space-y-5 rounded-lg border p-4">
      <div>
        <h3 className="font-medium">استوری بالای صفحه اصلی</h3>
        <p className="text-sm text-muted-foreground">
          هر استوری یک حلقه است و بخش‌هایش پشت سر هم پخش می‌شوند. هر بخش ویدیو یا تصویر است و توضیح و موارد متصل خودش را دارد. تصویر ۷ ثانیه می‌ماند.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border bg-muted/20 p-4">
        <p className="text-sm font-bold">استوری تازه</p>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,15rem)_1fr]">
          <div className="space-y-2">
            <ListingVideoUploader
              key={formKey}
              channel="general"
              basePath="/admin/videos"
              size="compact"
              title={title.trim() || "استوری"}
              onPublicIdChange={(publicId) => {
                if (!publicId) return;
                if (clips.some((clip) => clip.kind === "video" && clip.videoPublicId === publicId)) return;
                appendNewClip(emptyClip({ kind: "video", videoPublicId: publicId }));
                setFormKey((value) => value + 1);
              }}
              onBusyChange={setVideoBusy}
            />
            <StoryImageButton
              disabled={clips.length >= MAX_CLIPS}
              onUploaded={(imageUrl) => appendNewClip(emptyClip({ kind: "image", imageUrl }))}
            />
          </div>
          <div className="grid content-start gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem]">
            <div className="space-y-1">
              <Label>عنوان روی حلقه</Label>
              <Input
                value={title}
                maxLength={40}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="مثلاً برداشت امسال"
              />
            </div>
            <div className="space-y-1">
              <Label>لینک ادامه (اختیاری)</Label>
              <Input
                value={linkUrl}
                dir="ltr"
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="/special-sales"
              />
            </div>
            <div className="space-y-1">
              <Label>ترتیب</Label>
              <Input value={sortOrder} dir="ltr" onChange={(event) => setSortOrder(event.target.value)} />
            </div>
            <p className="text-xs text-muted-foreground sm:col-span-3">
              تا وقتی پردازش ویدیو تمام نشده، آن بخش در صفحه اصلی دیده نمی‌شود. حداکثر ۱۰ بخش در هر استوری و ۸ استوری.
            </p>
          </div>
        </div>

        <AdminStoryClipEditor
          title={title}
          clips={clips}
          linkUrl={linkUrl}
          disabled={createMutation.isPending}
          onChange={setClips}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-3">
          <Switch checked={isActive} onCheckedChange={setIsActive} />
          <span className="text-sm">فعال باشد</span>
          <Button
            type="button"
            disabled={createMutation.isPending || videoBusy || clips.length === 0 || title.trim().length === 0}
            onClick={() => createMutation.mutate()}
          >
            {createMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            افزودن استوری
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {query.isLoading ? (
          <p className="text-sm text-muted-foreground">در حال بارگذاری…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">هنوز استوری‌ای ثبت نشده و متن ویژه‌ها نمایش داده می‌شود.</p>
        ) : (
          items.map((item) => (
            <StoryRow
              key={`${item.id}:${signature(draftsOf(item))}`}
              item={item}
              saving={savingId === item.id && updateMutation.isPending}
              open={openId === item.id}
              onOpenChange={(next) => setOpenId(next ? item.id : null)}
              onUpdate={(payload) => updateMutation.mutateAsync({ itemId: item.id, ...payload }).catch(() => null)}
              onRemove={() => removeMutation.mutate(item.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};
