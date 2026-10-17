"use client";

import { useEffect, useState, type ComponentType } from "react";
import {
  ArrowUp,
  Check,
  Loader2,
  Megaphone,
  Package,
  Plus,
  Search,
  Store,
  UserRound,
  Wrench,
  X,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { adminApi } from "@/features/admin/api/admin.api";
import { cn } from "@/lib/utils";

export const STORY_ATTACHMENT_OPTIONS = [
  { value: "SUPPLIER", label: "تأمین‌کننده", icon: Store },
  { value: "PROFILE", label: "پروفایل", icon: UserRound },
  { value: "SERVICE", label: "خدمات‌دهنده", icon: Wrench },
  { value: "PRODUCT", label: "محصول", icon: Package },
  { value: "AD", label: "آگهی", icon: Megaphone },
] as const satisfies ReadonlyArray<{ value: string; label: string; icon: ComponentType<{ className?: string }> }>;

export type StoryAttachmentKind = (typeof STORY_ATTACHMENT_OPTIONS)[number]["value"];

export const MAX_STORY_CLIP_LINKS = 6;

export type StoryLinkDraft = {
  kind: StoryAttachmentKind;
  id: number;
  title: string;
  label: string;
  href: string;
  imageUrl: string | null;
  subtitle: string | null;
  unavailable?: boolean;
};

type StoryAttachmentHit = Omit<StoryLinkDraft, "unavailable">;

const kindOption = (kind: StoryAttachmentKind) =>
  STORY_ATTACHMENT_OPTIONS.find((option) => option.value === kind) ?? STORY_ATTACHMENT_OPTIONS[0];

const toFa = (value: number) => value.toLocaleString("fa-IR");

const Thumb = ({ link, size = "md" }: { link: Pick<StoryLinkDraft, "imageUrl" | "title" | "kind">; size?: "sm" | "md" }) => {
  const Icon = kindOption(link.kind).icon;
  const box = size === "sm" ? "size-10 rounded-lg" : "size-12 rounded-xl";
  return (
    <span className="relative shrink-0">
      {link.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={link.imageUrl} alt="" className={cn(box, "object-cover")} />
      ) : (
        <span className={cn(box, "flex items-center justify-center bg-emerald-100 text-sm font-bold text-emerald-800")}>
          {link.title.slice(0, 1)}
        </span>
      )}
      <span className="absolute -bottom-1 -left-1 flex size-5 items-center justify-center rounded-full border-2 border-background bg-emerald-600 text-white">
        <Icon className="size-2.5" />
      </span>
    </span>
  );
};

type AdminStoryAttachmentsProps = {
  value: StoryLinkDraft[];
  onChange: (value: StoryLinkDraft[]) => void;
  disabled?: boolean;
};

export const AdminStoryAttachments = ({ value, onChange, disabled }: AdminStoryAttachmentsProps) => {
  const [kind, setKind] = useState<StoryAttachmentKind | null>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<StoryAttachmentHit[]>([]);
  const [loading, setLoading] = useState(false);
  const full = value.length >= MAX_STORY_CLIP_LINKS;

  const visibleHits = hits.filter((hit) => hit.kind === kind);

  useEffect(() => {
    if (!kind) return;
    const handle = window.setTimeout(() => {
      setLoading(true);
      void adminApi
        .get<StoryAttachmentHit[]>("platform-settings/landing-stories/targets", { kind, q: query })
        .then((response) => setHits((response.data ?? []).map((hit) => ({ ...hit, kind }))))
        .catch(() => setHits([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => window.clearTimeout(handle);
  }, [kind, query]);

  const isChosen = (hit: StoryAttachmentHit) =>
    value.some((link) => link.kind === hit.kind && link.id === hit.id);

  const toggle = (hit: StoryAttachmentHit) => {
    if (isChosen(hit)) {
      onChange(value.filter((link) => !(link.kind === hit.kind && link.id === hit.id)));
      return;
    }
    if (full) return;
    onChange([...value, hit]);
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const next = [...value];
    [next[index - 1], next[index]] = [next[index]!, next[index - 1]!];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">موارد متصل</p>
          <p className="text-xs text-muted-foreground">کارت هر مورد زیر همین بخش نمایش داده می‌شود و کاربر با لمس آن وارد صفحه‌اش می‌شود.</p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold",
            full ? "bg-amber-100 text-amber-800" : "bg-muted text-muted-foreground",
          )}
        >
          {toFa(value.length)} از {toFa(MAX_STORY_CLIP_LINKS)}
        </span>
      </div>

      {value.length > 0 ? (
        <ul className="space-y-1.5">
          {value.map((link, index) => (
            <li
              key={`${link.kind}:${link.id}`}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border bg-card p-2",
                link.unavailable && "border-amber-300 bg-amber-50",
              )}
            >
              <Thumb link={link} />
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold text-emerald-700">{link.label || kindOption(link.kind).label}</span>
                <span className="block truncate text-sm font-semibold">{link.title}</span>
                {link.unavailable ? (
                  <span className="block truncate text-[11px] text-amber-700">این مورد فعلاً عمومی نیست و در استوری دیده نمی‌شود.</span>
                ) : link.subtitle ? (
                  <span className="block truncate text-[11px] text-muted-foreground">{link.subtitle}</span>
                ) : null}
              </span>
              <button
                type="button"
                disabled={disabled || index === 0}
                onClick={() => moveUp(index)}
                className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted disabled:opacity-30"
                aria-label="جلوتر نمایش بده"
              >
                <ArrowUp className="size-4" />
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(value.filter((_, linkIndex) => linkIndex !== index))}
                className="flex size-8 items-center justify-center rounded-full text-destructive hover:bg-destructive/10"
                aria-label="برداشتن"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed px-3 py-3 text-center text-xs text-muted-foreground">
          هنوز چیزی وصل نشده. نوع را انتخاب کنید و جستجو کنید.
        </p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {STORY_ATTACHMENT_OPTIONS.map((option) => {
          const Icon = option.icon;
          const activeKind = kind === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                activeKind
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                  : "bg-background text-muted-foreground hover:border-emerald-300 hover:text-emerald-800",
              )}
              onClick={() => {
                setKind(activeKind ? null : option.value);
                setQuery("");
              }}
            >
              <Icon className="size-3.5" />
              {option.label}
            </button>
          );
        })}
      </div>

      {kind ? (
        <div className="space-y-2 rounded-xl border bg-muted/30 p-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              autoFocus
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`جستجوی ${kindOption(kind).label} با نام یا شناسه`}
              className="bg-background pr-9"
            />
            {loading ? (
              <Loader2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            ) : null}
          </div>
          {full ? (
            <p className="px-1 text-[11px] text-amber-700">به سقف ۶ مورد رسیده‌اید. برای افزودن، یکی را بردارید.</p>
          ) : null}
          <div className="grid max-h-64 gap-1.5 overflow-y-auto sm:grid-cols-2">
            {!loading && visibleHits.length === 0 ? (
              <p className="col-span-full px-2 py-3 text-center text-xs text-muted-foreground">موردی پیدا نشد.</p>
            ) : null}
            {visibleHits.map((hit) => {
              const chosen = isChosen(hit);
              return (
                <button
                  key={`${hit.kind}:${hit.id}`}
                  type="button"
                  disabled={disabled || (!chosen && full)}
                  onClick={() => toggle(hit)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border bg-background p-1.5 text-right transition hover:border-emerald-400 disabled:opacity-50",
                    chosen && "border-emerald-600 bg-emerald-50",
                  )}
                >
                  <Thumb link={hit} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{hit.title}</span>
                    {hit.subtitle ? (
                      <span className="block truncate text-[11px] text-muted-foreground">{hit.subtitle}</span>
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full",
                      chosen ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {chosen ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
};
