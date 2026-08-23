import { resolveStorageUrl } from "@/features/profile/profile.utils";

import type {
  ChatMessage,
  ConversationDetail,
  InboxConversation,
  MessageAttachment,
} from "@/features/chat/api/chat.types";

const INVALID_STORED_PATH = /^(blob:|data:)/i;

/** MySQL / socket payloads sometimes return JSON columns as strings — parse once. */
export const parseMessageMetadata = (raw: unknown): Record<string, unknown> | null => {
  if (raw == null) return null;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      return null;
    } catch {
      return null;
    }
  }
  if (typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  return null;
};

/** Normalize API / websocket messages so attachment metadata is always a usable object. */
export const normalizeChatMessage = (message: ChatMessage): ChatMessage => {
  const metadata = parseMessageMetadata(message.metadata);
  if (message.kind !== "ATTACHMENT") {
    return metadata === message.metadata ? message : { ...message, metadata: metadata as ChatMessage["metadata"] };
  }

  if (!metadata) {
    return { ...message, metadata: null };
  }

  const rawPath =
    metadata.filePath ?? metadata.url ?? metadata.path ?? metadata.src ?? metadata.storageKey;
  if (typeof rawPath !== "string" || !rawPath.trim() || INVALID_STORED_PATH.test(rawPath.trim())) {
    if (!message.pending) {
      return { ...message, metadata: null };
    }
    return { ...message, metadata: metadata as ChatMessage["metadata"] };
  }

  let path = rawPath.trim().replace(/\\/g, "/").replace(/^\.\//, "");
  const publicIdx = path.indexOf("public/");
  if (publicIdx >= 0) path = path.slice(publicIdx);
  path = path.replace(/^\/+/, "");

  return {
    ...message,
    metadata: {
      ...metadata,
      filePath: path,
      fileName: String(metadata.fileName ?? metadata.name ?? "تصویر"),
      mimeType: String(metadata.mimeType ?? metadata.type ?? "image/jpeg"),
      size: Number(metadata.size ?? metadata.fileSize ?? 0),
    },
  };
};

const normalizeAttachmentPath = (filePath: string): string => {
  let path = filePath.trim().replace(/\\/g, "/").replace(/^\.\//, "");
  if (
    path.startsWith("blob:") ||
    path.startsWith("data:") ||
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  const publicIdx = path.indexOf("public/");
  if (publicIdx >= 0) path = path.slice(publicIdx);
  return path.replace(/^\/+/, "");
};

/**
 * Chat attachments are stored on the API under `public/conversation-attachments/`.
 * Serve via same-origin `/public/...` rewrite — not CDN STORAGE_URL (listings media).
 */
export const resolveAttachmentUrl = (filePath?: string | null): string | null => {
  if (!filePath?.trim()) return null;
  // Optimistic local previews only (pending messages).
  if (filePath.startsWith("blob:") || filePath.startsWith("data:")) return filePath;
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return resolveStorageUrl(filePath);
  }

  const normalized = normalizeAttachmentPath(filePath);
  if (normalized.startsWith("public/")) {
    return resolveStorageUrl(normalized);
  }

  return resolveStorageUrl(normalized);
};

export const isImageAttachment = (message: ChatMessage): boolean => {
  if (message.kind !== "ATTACHMENT") return false;
  const meta = parseMessageMetadata(message.metadata);
  if (!meta) return false;
  const mime = meta.mimeType;
  if (typeof mime === "string") return mime.startsWith("image/");
  const path = meta.filePath;
  return typeof path === "string" && !INVALID_STORED_PATH.test(path);
};

const attachmentPath = (meta: Record<string, unknown>) => {
  const raw =
    meta.filePath ??
    meta.url ??
    meta.path ??
    meta.src ??
    meta.storageKey ??
    meta.fileUrl;
  if (typeof raw !== "string" || !raw.trim()) return null;
  if (INVALID_STORED_PATH.test(raw.trim())) return null;
  return raw.trim();
};

export const getAttachment = (message: ChatMessage): MessageAttachment | null => {
  const meta = parseMessageMetadata(message.metadata);
  if (!meta) return null;
  const filePath = attachmentPath(meta);
  if (!filePath) return null;
  return {
    filePath,
    fileName: String(meta.fileName ?? meta.name ?? "تصویر"),
    mimeType: String(meta.mimeType ?? meta.type ?? "image/jpeg"),
    size: Number(meta.size ?? meta.fileSize ?? 0),
  };
};

export const conversationTitle = (
  conversation: Pick<InboxConversation, "kind" | "title" | "peer" | "context">,
): string => {
  if (conversation.peer) {
    const name = `${conversation.peer.firstName ?? ""} ${conversation.peer.lastName ?? ""}`.trim();
    if (name) return name;
  }
  if (conversation.title?.trim()) return conversation.title.trim();
  if (conversation.context?.title?.trim()) return conversation.context.title.trim();
  if (conversation.kind === "SUPPORT") return "پشتیبانی";
  return "گفتگو";
};

export const conversationAvatarUrl = (
  conversation: Pick<InboxConversation, "avatarPath" | "peer">,
): string | null => {
  if (conversation.peer?.avatar) return resolveStorageUrl(conversation.peer.avatar);
  return resolveStorageUrl(conversation.avatarPath ?? null);
};

export const conversationInitials = (
  conversation: Pick<InboxConversation, "kind" | "title" | "peer" | "context">,
): string => {
  const title = conversationTitle(conversation);
  const parts = title.split(" ").filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`;
  return title.slice(0, 2) || "گ";
};

export const messagePreview = (message: ChatMessage | null | undefined, fallback?: string | null): string => {
  if (!message) {
    const fb = fallback?.trim() ?? "";
    if (!fb) return "";
    // Legacy server previews used the original file name (e.g. "📎 download.jpg").
    if (/^📎\s+\S+\.(jpe?g|png|webp|gif|heic|avif)/i.test(fb)) return "🖼️ تصویر";
    return fb;
  }
  if (message.kind === "ATTACHMENT") {
    const caption = message.body?.trim();
    return caption ? `🖼️ ${caption}` : "🖼️ تصویر";
  }
  if (message.kind === "LISTING_CARD") return "📎 آگهی";
  if (message.kind === "SYSTEM") return message.body ?? "";
  return message.body ?? "";
};

const toDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Short time label for inbox list (e.g. "۱۴:۳۰" today, "دیروز", or date). */
export const formatInboxTime = (value?: string | null): string => {
  const date = toDate(value);
  if (!date) return "";

  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "دیروز";

  const days = (now.getTime() - date.getTime()) / (24 * 60 * 60 * 1000);
  if (days < 7) return date.toLocaleDateString("fa-IR", { weekday: "long" });

  return date.toLocaleDateString("fa-IR", { month: "short", day: "numeric" });
};

/** Time inside a message bubble (HH:MM). */
export const formatMessageTime = (value?: string | null): string => {
  const date = toDate(value);
  if (!date) return "";
  return date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
};

/** Day separator label used between message groups. */
export const formatDaySeparator = (value?: string | null): string => {
  const date = toDate(value);
  if (!date) return "";

  const now = new Date();
  if (date.toDateString() === now.toDateString()) return "امروز";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "دیروز";

  return date.toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });
};

export const dayKey = (value?: string | null): string => {
  const date = toDate(value);
  if (!date) return "";
  return date.toDateString();
};

/**
 * Resolve the "other party" in a conversation for the detail header — prefers the
 * DIRECT peer, otherwise the first non-self member (listing/group chats).
 */
export const getConversationParty = (
  detail: Pick<ConversationDetail, "peer" | "members" | "title" | "kind" | "context" | "avatarPath">,
): { name: string; avatarUrl: string | null; initials: string } => {
  // The official broadcast channel is identified by its title/avatar, not a peer.
  if (detail.kind === "BROADCAST") {
    const name = detail.title?.trim() || "اول کشاورز";
    const parts = name.split(" ").filter(Boolean);
    const initials = parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2) || "ا";
    return { name, avatarUrl: resolveStorageUrl(detail.avatarPath ?? null), initials };
  }

  const source = detail.peer ?? detail.members?.find((member) => !member.isSelf) ?? null;

  let name = "";
  let avatarUrl: string | null = null;

  if (source) {
    name = `${source.firstName ?? ""} ${source.lastName ?? ""}`.trim();
    avatarUrl = resolveStorageUrl(source.avatar ?? null);
  }

  if (!name) {
    name = detail.kind === "SUPPORT" ? "پشتیبانی" : detail.title?.trim() || "کاربر";
  }

  const parts = name.split(" ").filter(Boolean);
  const initials = parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2) || "ک";

  return { name, avatarUrl, initials };
};

export const listingHrefForContext = (detail: Pick<ConversationDetail, "contextType" | "contextId">): string | null => {
  if (!detail.contextId) return null;
  if (detail.contextType === "CLASSIFIED") return `/ads/${detail.contextId}`;
  if (detail.contextType === "OWNER_PRODUCT") return `/products/${detail.contextId}`;
  return null;
};
