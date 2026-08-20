"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import {
  Bold,
  Code,
  ImagePlus,
  Italic,
  Palette,
  SendHorizonal,
  Smile,
  Strikethrough,
  Type,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { isLikelyImageFile } from "@/lib/prepare-image-file";
import { EmojiPicker } from "@/features/chat/components/emoji-picker.view";

type ChatComposerProps = {
  onSendText: (body: string) => void;
  onSendImage: (file: File, caption: string) => void;
  onTyping?: (isTyping: boolean) => void;
  disabled?: boolean;
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const TYPING_PING_INTERVAL_MS = 2500;
const TYPING_STOP_DELAY_MS = 3000;

export const ChatComposer = ({ onSendText, onSendImage, onTyping, disabled }: ChatComposerProps) => {
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showFormat, setShowFormat] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onTypingRef = useRef(onTyping);
  const lastTypingPingRef = useRef(0);
  const stopTypingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onTypingRef.current = onTyping;
  }, [onTyping]);

  const stopTyping = useCallback(() => {
    if (stopTypingTimeoutRef.current) {
      clearTimeout(stopTypingTimeoutRef.current);
      stopTypingTimeoutRef.current = null;
    }
    if (lastTypingPingRef.current !== 0) {
      lastTypingPingRef.current = 0;
      onTypingRef.current?.(false);
    }
  }, []);

  const pingTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastTypingPingRef.current > TYPING_PING_INTERVAL_MS) {
      lastTypingPingRef.current = now;
      onTypingRef.current?.(true);
    }
    if (stopTypingTimeoutRef.current) clearTimeout(stopTypingTimeoutRef.current);
    stopTypingTimeoutRef.current = setTimeout(stopTyping, TYPING_STOP_DELAY_MS);
  }, [stopTyping]);

  useEffect(() => {
    return () => {
      if (stopTypingTimeoutRef.current) clearTimeout(stopTypingTimeoutRef.current);
      onTypingRef.current?.(false);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!isLikelyImageFile(file)) {
      setError("فقط ارسال تصویر مجاز است.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("حجم تصویر باید کمتر از ۸ مگابایت باشد.");
      return;
    }

    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setShowEmoji(false);
  };

  const handleSend = () => {
    if (disabled) return;
    const trimmed = text.trim();

    if (image) {
      onSendImage(image, trimmed);
      setText("");
      clearImage();
      setShowEmoji(false);
      stopTyping();
      return;
    }

    if (!trimmed) return;
    onSendText(trimmed);
    setText("");
    setShowEmoji(false);
    stopTyping();
  };

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value;
    setText(value);
    if (value.trim()) pingTyping();
    else stopTyping();
  };

  // Wrap the current selection (or caret) with a formatting marker, e.g. "*bold*".
  // Trims spaces inside the selection so RTL/image-caption selections still format.
  const wrapSelection = useCallback(
    (marker: string) => {
      if (disabled) return;
      const el = textareaRef.current;
      if (!el) return;

      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      const raw = el.value.slice(start, end);
      const leading = raw.match(/^\s*/)?.[0] ?? "";
      const trailing = raw.match(/\s*$/)?.[0] ?? "";
      const inner = raw.slice(leading.length, raw.length - trailing.length);

      setText(
        (prev) =>
          `${prev.slice(0, start)}${leading}${marker}${inner}${marker}${trailing}${prev.slice(end)}`,
      );

      requestAnimationFrame(() => {
        el.focus();
        const innerStart = start + leading.length + marker.length;
        const innerEnd = innerStart + inner.length;
        el.setSelectionRange(innerStart, innerEnd);
      });
      pingTyping();
    },
    [disabled, pingTyping],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
      const key = event.key.toLowerCase();
      if (key === "b") {
        event.preventDefault();
        wrapSelection("*");
        return;
      }
      if (key === "i") {
        event.preventDefault();
        wrapSelection("_");
        return;
      }
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const canSend = !disabled && (Boolean(image) || text.trim().length > 0);

  return (
    <div className="sticky bottom-0 z-20 border-t border-border/60 bg-background/95 px-2 pb-2 pt-2 backdrop-blur-md">
      {showEmoji ? (
        <div className="pb-2">
          <EmojiPicker onSelect={(emoji) => setText((prev) => prev + emoji)} />
        </div>
      ) : null}

      {showFormat ? (
        <div className="mb-2 flex items-center gap-1 rounded-2xl border border-border bg-muted/40 px-1.5 py-1">
          <FormatButton label="پررنگ (Ctrl+B)" onClick={() => wrapSelection("*")}>
            <Bold className="size-4" />
          </FormatButton>
          <FormatButton label="مورب (Ctrl+I)" onClick={() => wrapSelection("_")}>
            <Italic className="size-4" />
          </FormatButton>
          <FormatButton label="خط‌خورده" onClick={() => wrapSelection("~")}>
            <Strikethrough className="size-4" />
          </FormatButton>
          <FormatButton label="کد" onClick={() => wrapSelection("`")}>
            <Code className="size-4" />
          </FormatButton>
          <FormatButton label="متن قرمز" onClick={() => wrapSelection("||")}>
            <Palette className="size-4 text-red-500" />
          </FormatButton>
          <span className="mr-auto pl-2 text-[10px] text-muted-foreground/70">
            متن را انتخاب کنید سپس یک قالب را بزنید
          </span>
        </div>
      ) : null}

      {previewUrl ? (
        <div className="mb-2 flex items-center gap-3 px-1">
          <div className="relative size-16 overflow-hidden rounded-xl border border-border">
            <Image
              src={previewUrl}
              alt="پیش‌نمایش"
              fill
              unoptimized
              className="object-cover"
            />
            <button
              type="button"
              onClick={clearImage}
              className="absolute -left-1.5 -top-1.5 z-10 flex size-5 items-center justify-center rounded-full bg-foreground text-background shadow"
              aria-label="حذف تصویر"
            >
              <X className="size-3" />
            </button>
          </div>
          <span className="text-xs text-muted-foreground">تصویر آماده ارسال است. می‌توانید متن هم اضافه کنید.</span>
        </div>
      ) : null}

      {error ? <p className="px-2 pb-2 text-xs text-red-500">{error}</p> : null}

      <div className="flex items-end gap-1.5">
        <div className="flex min-w-0 flex-1 items-end gap-0.5 rounded-3xl border border-border bg-muted/40 px-1.5 py-1 transition focus-within:border-primary/60 focus-within:bg-background">
          <button
            type="button"
            onClick={() => {
              setShowFormat(false);
              setShowEmoji((prev) => !prev);
            }}
            className={cn(
              "flex size-8 shrink-0 items-center justify-center self-end rounded-full transition",
              showEmoji ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
            aria-label="ایموجی"
          >
            <Smile className="size-5" />
          </button>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowEmoji(false)}
            rows={1}
            placeholder="پیام بنویسید..."
            className="max-h-[120px] min-h-9 w-full resize-none bg-transparent px-1 py-1.5 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground/70"
          />

          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setShowEmoji(false);
              setShowFormat((prev) => !prev);
            }}
            className={cn(
              "flex size-8 shrink-0 items-center justify-center self-end rounded-full transition",
              showFormat ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
            aria-label="قالب‌بندی متن"
            title="قالب‌بندی متن"
          >
            <Type className="size-5" />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex size-8 shrink-0 items-center justify-center self-end rounded-full text-muted-foreground transition hover:text-foreground"
            aria-label="ارسال تصویر"
          >
            <ImagePlus className="size-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full shadow-sm transition",
            canSend
              ? "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95"
              : "cursor-not-allowed bg-muted text-muted-foreground/50",
          )}
          aria-label="ارسال"
        >
          <SendHorizonal className="size-5 -scale-x-100" />
        </button>
      </div>
    </div>
  );
};

const FormatButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-background hover:text-foreground"
    aria-label={label}
    title={label}
  >
    {children}
  </button>
);
