"use client";

import { useState } from "react";
import { ArrowRight, ArrowLeft, Film, ImageIcon, Link2, MessageSquareText, Play, Trash2 } from "lucide-react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminStoryAttachments,
  type StoryLinkDraft,
} from "@/features/admin/components/admin-story-attachment.view";
import { StoryClipSheet } from "@/features/home/components/landing-stories/components/story-clip-sheet.view";
import { cn } from "@/lib/utils";

export const MAX_STORY_CAPTION_LENGTH = 500;

export type StoryClipDraft = (
  | { kind: "video"; videoPublicId: string; poster?: string | null; status?: string | null }
  | { kind: "image"; imageUrl: string }
) & { caption: string; links: StoryLinkDraft[] };

export const storyClipPayload = (clip: StoryClipDraft) => {
  const extras = {
    caption: clip.caption.trim() || null,
    links: clip.links.map(({ kind, id }) => ({ kind, id })),
  };
  return clip.kind === "image"
    ? { kind: "image" as const, imageUrl: clip.imageUrl, ...extras }
    : { kind: "video" as const, videoPublicId: clip.videoPublicId, ...extras };
};

const STATUS_LABEL: Record<string, string> = {
  ready: "آماده",
  converting: "در حال پردازش",
  uploading: "در حال بارگذاری",
  failed: "ناموفق",
  pending_upload: "در انتظار",
  missing: "پیدا نشد",
};

const toFa = (value: number) => value.toLocaleString("fa-IR");

const clipPoster = (clip: StoryClipDraft) => {
  const raw = clip.kind === "image" ? clip.imageUrl : clip.poster;
  if (!raw?.trim()) return null;
  return raw.startsWith("//") ? `https:${raw}` : raw;
};

const clipKey = (clip: StoryClipDraft, index: number) =>
  clip.kind === "video" ? clip.videoPublicId : `image-${index}-${clip.imageUrl}`;

type AdminStoryClipEditorProps = {
  title: string;
  clips: StoryClipDraft[];
  linkUrl?: string | null;
  onChange: (clips: StoryClipDraft[]) => void;
  disabled?: boolean;
};

export const AdminStoryClipEditor = ({ title, clips, linkUrl, onChange, disabled }: AdminStoryClipEditorProps) => {
  const [selected, setSelected] = useState(0);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const index = Math.min(selected, Math.max(0, clips.length - 1));
  const clip = clips[index];

  if (!clip) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-8 text-center">
        <Film className="size-6 text-muted-foreground" />
        <p className="text-sm font-medium">هنوز بخشی اضافه نشده</p>
        <p className="text-xs text-muted-foreground">ویدیو یا تصویر اضافه کنید تا بتوانید روی هر بخش توضیح و مورد متصل بگذارید.</p>
      </div>
    );
  }

  const patch = (next: Partial<Pick<StoryClipDraft, "caption" | "links">>) => {
    onChange(clips.map((entry, entryIndex) => (entryIndex === index ? { ...entry, ...next } : entry)));
  };

  const move = (direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= clips.length) return;
    const next = [...clips];
    [next[index], next[target]] = [next[target]!, next[index]!];
    onChange(next);
    setSelected(target);
  };

  const remove = () => {
    if (clips.length <= 1) return;
    onChange(clips.filter((_, entryIndex) => entryIndex !== index));
    setSelected(Math.max(0, index - 1));
  };

  const poster = clipPoster(clip);
  const visibleLinks = clip.links.filter((link) => !link.unavailable);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {clips.map((entry, entryIndex) => {
          const thumb = clipPoster(entry);
          const active = entryIndex === index;
          const status = entry.kind === "video" ? (entry.status ?? null) : "ready";
          return (
            <button
              key={clipKey(entry, entryIndex)}
              type="button"
              onClick={() => {
                setSelected(entryIndex);
                setPreviewExpanded(false);
              }}
              className={cn(
                "group relative w-20 shrink-0 overflow-hidden rounded-xl text-start ring-2 ring-offset-2 ring-offset-background transition",
                active ? "ring-emerald-600" : "ring-transparent hover:ring-emerald-200",
              )}
            >
              <span className="relative block aspect-9/16 bg-linear-to-br from-emerald-800 to-emerald-950">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" className="size-full object-cover" />
                ) : (
                  <span className="flex size-full items-center justify-center text-white/70">
                    <Film className="size-5" />
                  </span>
                )}
                <span className="absolute inset-x-0 top-0 flex items-center justify-between bg-linear-to-b from-black/70 to-transparent p-1.5 text-[10px] font-bold text-white">
                  <span>{toFa(entryIndex + 1)}</span>
                  {entry.kind === "image" ? <ImageIcon className="size-3" /> : <Play className="size-3 fill-white" />}
                </span>
                <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/75 to-transparent p-1.5 text-[10px] font-bold text-white">
                  {entry.caption.trim() ? <MessageSquareText className="size-3" aria-label="توضیح دارد" /> : null}
                  {entry.links.length ? (
                    <span className="inline-flex items-center gap-0.5">
                      <Link2 className="size-3" />
                      {toFa(entry.links.length)}
                    </span>
                  ) : null}
                </span>
              </span>
              {status && status !== "ready" ? (
                <span className="block bg-amber-100 px-1 py-0.5 text-center text-[9px] font-bold text-amber-800">
                  {STATUS_LABEL[status] ?? status}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_15.5rem]">
        <div className="space-y-4 rounded-2xl border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold">
              بخش {toFa(index + 1)} از {toFa(clips.length)}
              <span className="ms-2 text-xs font-normal text-muted-foreground">
                {clip.kind === "image" ? "تصویر · ۷ ثانیه" : "ویدیو"}
              </span>
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={disabled || index === 0}
                onClick={() => move(-1)}
                className="flex size-8 items-center justify-center rounded-full border text-muted-foreground hover:bg-muted disabled:opacity-30"
                aria-label="انتقال به قبل"
              >
                <ArrowRight className="size-4" />
              </button>
              <button
                type="button"
                disabled={disabled || index === clips.length - 1}
                onClick={() => move(1)}
                className="flex size-8 items-center justify-center rounded-full border text-muted-foreground hover:bg-muted disabled:opacity-30"
                aria-label="انتقال به بعد"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                disabled={disabled || clips.length <= 1}
                onClick={remove}
                className="flex h-8 items-center gap-1 rounded-full border border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-30"
              >
                <Trash2 className="size-3.5" />
                حذف بخش
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor={`story-caption-${index}`}>توضیح این بخش</Label>
              <span
                className={cn(
                  "text-[11px] tabular-nums",
                  clip.caption.length > MAX_STORY_CAPTION_LENGTH - 50 ? "text-amber-700" : "text-muted-foreground",
                )}
              >
                {toFa(clip.caption.length)} / {toFa(MAX_STORY_CAPTION_LENGTH)}
              </span>
            </div>
            <Textarea
              id={`story-caption-${index}`}
              value={clip.caption}
              disabled={disabled}
              maxLength={MAX_STORY_CAPTION_LENGTH}
              rows={4}
              onChange={(event) => patch({ caption: event.target.value })}
              placeholder="مثلاً: برداشت گوجهٔ گلخانه‌ای امسال؛ برای خرید عمده روی کارت تأمین‌کننده بزنید."
              className="resize-none leading-7"
            />
            <p className="text-[11px] text-muted-foreground">
              دو خط اول روی استوری دیده می‌شود. با لمس متن، کامل باز می‌شود و پخش تا بستن آن متوقف می‌ماند.
            </p>
          </div>

          <AdminStoryAttachments
            value={clip.links}
            disabled={disabled}
            onChange={(links) => patch({ links })}
          />
        </div>

        <div className="mx-auto w-full max-w-[15.5rem] space-y-2 lg:sticky lg:top-4 lg:self-start">
          <p className="text-center text-xs font-medium text-muted-foreground">پیش‌نمایش روی گوشی</p>
          <div className="relative aspect-9/19 overflow-hidden rounded-[2.2rem] border-[7px] border-zinc-900 bg-black text-white shadow-xl">
            {poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-emerald-800 to-emerald-950 text-white/60">
                <Film className="size-8" />
              </span>
            )}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-linear-to-b from-black/70 to-transparent" />
            <div className="absolute inset-x-0 top-0 z-20 flex gap-0.5 px-2.5 pt-3">
              {clips.map((entry, entryIndex) => (
                <span key={clipKey(entry, entryIndex)} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/35">
                  <span
                    className="block h-full bg-white"
                    style={{ width: entryIndex < index ? "100%" : entryIndex === index ? "45%" : "0%" }}
                  />
                </span>
              ))}
            </div>
            <div className="absolute inset-x-0 top-5 z-20 flex items-center gap-1.5 px-2.5">
              <span className="block size-6 overflow-hidden rounded-full bg-emerald-700 ring-1 ring-white/80">
                {poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={poster} alt="" className="size-full object-cover" />
                ) : null}
              </span>
              <span className="truncate text-[11px] font-bold drop-shadow">{title.trim() || "عنوان استوری"}</span>
            </div>
            <StoryClipSheet
              caption={clip.caption}
              links={visibleLinks}
              linkUrl={linkUrl}
              expanded={previewExpanded}
              onExpandedChange={setPreviewExpanded}
              preview
            />
          </div>
          {clip.caption.trim() || visibleLinks.length ? null : (
            <p className="text-center text-[11px] text-muted-foreground">برای دیدن نتیجه، توضیح بنویسید یا موردی وصل کنید.</p>
          )}
        </div>
      </div>
    </div>
  );
};
