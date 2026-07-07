"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, SendHorizonal, Smile, X } from "lucide-react";

import { cn } from "@/lib/utils";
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

    if (!file.type.startsWith("image/")) {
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

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const canSend = !disabled && (Boolean(image) || text.trim().length > 0);

  return (
    <div className="sticky bottom-0 z-20 border-t border-border/60 bg-background/95 backdrop-blur-md">
      {showEmoji ? (
        <div className="px-2 pt-2">
          <EmojiPicker onSelect={(emoji) => setText((prev) => prev + emoji)} />
        </div>
      ) : null}

      {previewUrl ? (
        <div className="flex items-center gap-3 px-3 pt-3">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="پیش‌نمایش"
              className="size-16 rounded-xl border border-border object-cover"
            />
            <button
              type="button"
              onClick={clearImage}
              className="absolute -left-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-foreground text-background shadow"
              aria-label="حذف تصویر"
            >
              <X className="size-3" />
            </button>
          </div>
          <span className="text-xs text-muted-foreground">تصویر آماده ارسال است. می‌توانید متن هم اضافه کنید.</span>
        </div>
      ) : null}

      {error ? <p className="px-4 pt-2 text-xs text-red-500">{error}</p> : null}

      <div className="flex items-end gap-1.5 px-2 py-2">
        <button
          type="button"
          onClick={() => setShowEmoji((prev) => !prev)}
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full transition",
            showEmoji ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          aria-label="ایموجی"
        >
          <Smile className="size-5" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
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

        <div className="flex min-w-0 flex-1 items-end rounded-2xl border border-border bg-muted/40 px-3 py-1.5">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowEmoji(false)}
            rows={1}
            placeholder="پیام بنویسید..."
            className="max-h-[120px] w-full resize-none bg-transparent text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground/70"
          />
        </div>

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full transition",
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
