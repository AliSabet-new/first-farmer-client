"use client";

import { useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";

import { cn } from "@/lib/utils";

type TagChipInputProps = {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  disabled?: boolean;
  maxTags?: number;
  label?: string;
  hint?: string;
};

const normalizeTag = (raw: string) => raw.trim().replace(/\s+/g, " ");

export const TagChipInput = ({
  value,
  onChange,
  suggestions = [],
  placeholder = "بنویسید و Enter بزنید",
  disabled,
  maxTags = 20,
  label,
  hint,
}: TagChipInputProps) => {
  const [draft, setDraft] = useState("");

  const addTag = (raw: string) => {
    const tag = normalizeTag(raw);
    if (!tag || disabled) return;
    if (value.some((item) => item === tag)) {
      setDraft("");
      return;
    }
    if (value.length >= maxTags) return;
    onChange([...value, tag]);
    setDraft("");
  };

  const removeTag = (tag: string) => {
    if (disabled) return;
    onChange(value.filter((item) => item !== tag));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(draft);
      return;
    }
    if (event.key === "Backspace" && !draft && value.length > 0) {
      removeTag(value[value.length - 1]!);
    }
  };

  const unusedSuggestions = suggestions.filter(
    (item) => !value.some((tag) => tag === item),
  );

  return (
    <div className="space-y-2">
      {label ? <p className="text-sm font-medium text-foreground">{label}</p> : null}
      {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}

      <div
        className={cn(
          "flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-border/80 bg-background px-2.5 py-2",
          "focus-within:border-emerald-500/40 focus-within:ring-2 focus-within:ring-emerald-500/10",
          disabled && "opacity-60",
        )}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex max-w-full items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
          >
            <span className="truncate">{tag}</span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => removeTag(tag)}
              aria-label={`حذف ${tag}`}
              className="rounded-full p-0.5 hover:bg-white/20"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          disabled={disabled || value.length >= maxTags}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (draft.trim()) addTag(draft);
          }}
          placeholder={value.length === 0 ? placeholder : "افزودن…"}
          className="min-w-[8rem] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
        />
        <button
          type="button"
          disabled={disabled || !draft.trim() || value.length >= maxTags}
          onClick={() => addTag(draft)}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition hover:bg-emerald-500/10 hover:text-emerald-700 disabled:opacity-40"
          aria-label="افزودن"
        >
          <Plus className="size-4" />
        </button>
      </div>

      {unusedSuggestions.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {unusedSuggestions.slice(0, 12).map((item) => (
            <button
              key={item}
              type="button"
              disabled={disabled || value.length >= maxTags}
              onClick={() => addTag(item)}
              className="rounded-full border border-dashed border-border/80 bg-muted/20 px-2.5 py-1 text-[11px] text-muted-foreground transition hover:border-emerald-500/30 hover:bg-emerald-500/[0.06] hover:text-emerald-800 disabled:opacity-40"
            >
              + {item}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
