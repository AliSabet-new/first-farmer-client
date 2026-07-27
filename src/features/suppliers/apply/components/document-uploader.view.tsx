"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, ImagePlus, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_FILES = 10;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/jpg,image/png,application/pdf";

export type DocumentItem =
  | { source: "existing"; path: string; name: string; url?: string }
  | { source: "new"; clientId: string; file: File };

type DocumentUploaderProps = {
  items: DocumentItem[];
  onChange: (items: DocumentItem[]) => void;
  disabled?: boolean;
  error?: string | null;
  title?: string;
  description?: string;
};

const createClientId = () => `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const DocumentUploader = ({
  items,
  onChange,
  disabled = false,
  error,
  title = "مدارک کسب‌وکار",
  description = "چند فایل تصویر JPG/PNG یا PDF — حداکثر ۱۰ (اختیاری)",
}: DocumentUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      for (const url of objectUrlsRef.current) URL.revokeObjectURL(url);
      objectUrlsRef.current = [];
    };
  }, []);

  const handlePick = (picked: FileList | null) => {
    if (!picked?.length) return;
    setLocalError(null);

    const next = [...items];
    for (const file of Array.from(picked)) {
      if (next.length >= MAX_FILES) {
        setLocalError(`حداکثر ${MAX_FILES} فایل مجاز است`);
        break;
      }
      if (file.size > MAX_BYTES) {
        setLocalError("حجم هر فایل حداکثر ۱۰ مگابایت است");
        continue;
      }
      const isImage = file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/jpg";
      const isPdf = file.type === "application/pdf";
      if (!isImage && !isPdf) {
        setLocalError("فقط JPG، PNG یا PDF مجاز است");
        continue;
      }
      next.push({ source: "new", clientId: createClientId(), file });
    }
    onChange(next);
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const displayError = error || localError;

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <Upload className="size-8 text-muted-foreground/60" />
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || items.length >= MAX_FILES}
            onClick={() => inputRef.current?.click()}
          >
            بارگذاری مدارک
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => {
              handlePick(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, index) => {
            const name =
              item.source === "existing"
                ? item.name
                : item.file.name;
            const isPdf =
              item.source === "existing"
                ? item.name.toLowerCase().endsWith(".pdf")
                : item.file.type === "application/pdf";

            return (
              <li
                key={item.source === "existing" ? item.path : item.clientId}
                className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                  {isPdf ? (
                    <FileText className="size-4 text-muted-foreground" />
                  ) : (
                    <ImagePlus className="size-4 text-muted-foreground" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{name}</span>
                  {item.source === "new" ? (
                    <span className="text-[11px] text-muted-foreground">
                      {formatBytes(item.file.size)}
                    </span>
                  ) : null}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeAt(index)}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-destructive",
                    disabled && "opacity-50",
                  )}
                  aria-label="حذف"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {displayError ? <p className="text-xs text-destructive">{displayError}</p> : null}
    </div>
  );
};
