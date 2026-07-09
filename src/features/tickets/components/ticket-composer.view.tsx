"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, SendHorizonal } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  onSend: (body: string) => void;
  disabled?: boolean;
  isPending?: boolean;
  placeholder?: string;
};

export const TicketComposer = ({
  onSend,
  disabled = false,
  isPending = false,
  placeholder = "پیام خود را بنویسید...",
}: Props) => {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled || isPending) return;
    onSend(trimmed);
    setText("");
  };

  const canSend = !disabled && !isPending && text.trim().length > 0;

  return (
    <div className="sticky bottom-0 z-20 border-t border-border/60 bg-background/95 px-2 pb-2 pt-2 backdrop-blur-md">
      <div className="flex items-end gap-1.5">
        <div className="flex min-w-0 flex-1 items-end rounded-3xl border border-border bg-muted/40 px-3 py-1.5 transition focus-within:border-primary/60 focus-within:bg-background">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleSend();
              }
            }}
            rows={1}
            disabled={disabled || isPending}
            placeholder={placeholder}
            className="max-h-[120px] min-h-9 w-full resize-none bg-transparent py-1.5 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground/70"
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
          {isPending ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <SendHorizonal className="size-5 -scale-x-100" />
          )}
        </button>
      </div>
    </div>
  );
};
