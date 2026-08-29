import type { LucideIcon } from "lucide-react";
import {
  BookMarked,
  Cpu,
  GraduationCap,
  Lightbulb,
  Mic,
  Newspaper,
  Sparkles,
  Sprout,
  Users,
} from "lucide-react";

import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import {
  isExperienceTag,
  isNewsTag,
  isPodcastTag,
} from "@/features/blog/blog-tag.helpers";

const matchName = (tag: BlogTagApiItem, ...needles: string[]) => {
  const name = tag.name.toLowerCase();
  return needles.some((needle) => name.includes(needle.toLowerCase()));
};

export const getBlogTagIcon = (tag: BlogTagApiItem): { Icon: LucideIcon; className: string } => {
  if (isNewsTag(tag)) return { Icon: Newspaper, className: "text-emerald-700" };
  if (matchName(tag, "آموزش", "tutorial")) return { Icon: GraduationCap, className: "text-emerald-600" };
  if (matchName(tag, "دانست", "fact", "tip")) return { Icon: Lightbulb, className: "text-amber-600" };
  if (matchName(tag, "تکن", "tech", "drone", "پهپاد")) return { Icon: Cpu, className: "text-sky-600" };
  if (isExperienceTag(tag) || matchName(tag, "تجربه", "experience")) {
    return { Icon: Users, className: "text-orange-600" };
  }
  if (isPodcastTag(tag) || matchName(tag, "پادکست", "podcast")) {
    return { Icon: Mic, className: "text-rose-500" };
  }
  if (matchName(tag, "فرهنگ", "زندگی", "culture", "life")) {
    return { Icon: Sparkles, className: "text-indigo-500" };
  }
  if (matchName(tag, "کشاور", "farm", "محصول", "crop")) {
    return { Icon: Sprout, className: "text-lime-700" };
  }
  return { Icon: BookMarked, className: "text-gray-600" };
};
