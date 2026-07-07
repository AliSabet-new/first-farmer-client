"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type TypingBubbleProps = {
  avatarUrl?: string | null;
  initials?: string;
};

export const TypingBubble = ({ avatarUrl, initials = "گ" }: TypingBubbleProps) => (
  <div className="flex items-end gap-2">
    <Avatar className="size-6 shrink-0 border border-border/60">
      {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
      <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
        {initials}
      </AvatarFallback>
    </Avatar>
    <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-card px-3.5 py-2.5 shadow-sm ring-1 ring-border/50">
      <Dot delay="0ms" />
      <Dot delay="150ms" />
      <Dot delay="300ms" />
    </div>
  </div>
);

const Dot = ({ delay }: { delay: string }) => (
  <span
    className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
    style={{ animationDelay: delay, animationDuration: "1s" }}
  />
);
