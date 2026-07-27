"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

export type MessageMenuAction = {
  id: string;
  label: string;
  icon: React.ReactNode;
  destructive?: boolean;
  onSelect: () => void;
};

type MessageActionsMenuProps = {
  open: boolean;
  x: number;
  y: number;
  onClose: () => void;
  actions: MessageMenuAction[];
};

const MENU_WIDTH = 200;

export const MessageActionsMenu = ({
  open,
  x,
  y,
  onClose,
  actions,
}: MessageActionsMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: x, top: y });

  useLayoutEffect(() => {
    if (!open) return;
    const el = ref.current;
    const width = el?.offsetWidth ?? MENU_WIDTH;
    const height = el?.offsetHeight ?? 120;
    const pad = 10;
    const left = Math.min(
      Math.max(pad, x - width / 2),
      window.innerWidth - width - pad,
    );
    const top = Math.min(
      Math.max(pad, y + 8),
      window.innerHeight - height - pad,
    );
    setPos({ left, top });
  }, [open, x, y, actions.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (ref.current && target && !ref.current.contains(target)) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("touchstart", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("touchstart", onPointer);
    };
  }, [open, onClose]);

  if (!open || actions.length === 0 || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[400]" role="presentation">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div
        ref={ref}
        role="menu"
        dir="rtl"
        style={{ left: pos.left, top: pos.top, width: MENU_WIDTH }}
        className="absolute overflow-hidden rounded-2xl border border-border/70 bg-popover text-popover-foreground shadow-xl"
      >
        <ul className="p-1.5">
          {actions.map((action) => (
            <li key={action.id}>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  action.onSelect();
                  onClose();
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                  action.destructive
                    ? "text-destructive hover:bg-destructive/10"
                    : "text-foreground hover:bg-muted",
                )}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/80">
                  {action.icon}
                </span>
                <span className="flex-1 text-right">{action.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  );
};
