"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

type EmojiCategory = {
  id: string;
  label: string;
  icon: string;
  emojis: string[];
};

const CATEGORIES: EmojiCategory[] = [
  {
    id: "smileys",
    label: "احساسات",
    icon: "😀",
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇",
      "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚",
      "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥳",
      "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "😣", "😖", "😫",
      "😩", "🥺", "😢", "😭", "😤", "😠", "😡", "🤬", "🤯", "😳",
      "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗", "🤔", "🤭",
      "🥱", "😴", "😌", "😷", "🤒", "🤕", "🤢", "🤮", "🥴", "😵",
    ],
  },
  {
    id: "gestures",
    label: "دست‌ها",
    icon: "👍",
    emojis: [
      "👍", "👎", "👌", "🤌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙",
      "👈", "👉", "👆", "👇", "☝️", "✋", "🤚", "🖐️", "🖖", "👋",
      "🤝", "🙏", "✍️", "💪", "🦾", "👏", "🙌", "👐", "🤲", "🫶",
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔",
      "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "❤️‍🔥",
    ],
  },
  {
    id: "animals",
    label: "طبیعت",
    icon: "🌱",
    emojis: [
      "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯",
      "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🦆", "🦅",
      "🌱", "🌿", "☘️", "🍀", "🎋", "🌾", "🌷", "🌹", "🌸", "🌺",
      "🌻", "🌼", "🌳", "🌲", "🌴", "🌵", "🍁", "🍂", "🍃", "🌍",
      "☀️", "🌤️", "⛅", "🌧️", "⛈️", "❄️", "🔥", "💧", "🌈", "⭐",
    ],
  },
  {
    id: "food",
    label: "خوراکی",
    icon: "🍎",
    emojis: [
      "🍎", "🍏", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈",
      "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🍆", "🥑", "🥦",
      "🥬", "🥒", "🌶️", "🌽", "🥕", "🧄", "🧅", "🥔", "🍠", "🥜",
      "🍞", "🥐", "🥖", "🧀", "🥚", "🍳", "🥩", "🍗", "🍖", "🌭",
      "🍔", "🍟", "🍕", "🥗", "🍜", "🍲", "🍚", "🍣", "🍰", "☕",
    ],
  },
  {
    id: "objects",
    label: "اشیا",
    icon: "🎁",
    emojis: [
      "🎉", "🎊", "🎁", "🎈", "🎂", "🏆", "🥇", "🎯", "🎮", "🎧",
      "📱", "💻", "⌨️", "🖥️", "🖨️", "📷", "📸", "🔋", "💡", "🔦",
      "💰", "💵", "💳", "🧾", "📈", "📉", "📊", "📅", "📌", "📎",
      "✅", "❌", "⚠️", "❗", "❓", "💯", "🔔", "🔕", "🚀", "✨",
      "🚗", "🚙", "🚚", "🚜", "🏠", "🏡", "🏢", "🏭", "🌉", "📍",
    ],
  },
];

type EmojiPickerProps = {
  onSelect: (emoji: string) => void;
  className?: string;
};

export const EmojiPicker = ({ onSelect, className }: EmojiPickerProps) => {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const category = CATEGORIES.find((item) => item.id === activeCategory) ?? CATEGORIES[0];

  return (
    <div
      className={cn(
        "flex h-64 w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-lg",
        className,
      )}
      dir="rtl"
    >
      <div className="scrollbar-slim grid grid-cols-6 gap-1 overflow-y-auto p-2">
        {category.emojis.map((emoji, index) => (
          <button
            key={`${category.id}-${index}`}
            type="button"
            onClick={() => onSelect(emoji)}
            className="flex aspect-square items-center justify-center rounded-lg text-2xl transition hover:bg-muted active:scale-90"
            aria-label={emoji}
          >
            {emoji}
          </button>
        ))}
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-border/60 bg-muted/30 px-2 py-1.5">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveCategory(item.id)}
            className={cn(
              "flex size-9 items-center justify-center rounded-lg text-xl transition",
              item.id === activeCategory ? "bg-background shadow-sm" : "opacity-60 hover:opacity-100",
            )}
            aria-label={item.label}
            title={item.label}
          >
            {item.icon}
          </button>
        ))}
      </div>
    </div>
  );
};
