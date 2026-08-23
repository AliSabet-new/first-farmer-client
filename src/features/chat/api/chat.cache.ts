import type { QueryClient } from "@tanstack/react-query";

import { chatKeys } from "@/features/chat/api/chat.keys";
import type { ChatMessage, InboxConversation } from "@/features/chat/api/chat.types";
import { normalizeChatMessage } from "@/features/chat/api/chat.utils";
import type { MessagesPage } from "@/features/chat/api/use-messages.api";

type MessagesInfinite = {
  pages: MessagesPage[];
  pageParams: unknown[];
};

type InboxPage = { items: InboxConversation[]; hasNextPage: boolean };
type InboxInfinite = { pages: InboxPage[]; pageParams: unknown[] };

/** Append (or replace by clientMessageId/id) a message into the newest page of the thread cache. */
export const upsertMessageInCache = (
  queryClient: QueryClient,
  publicId: string,
  message: ChatMessage,
) => {
  const normalized = normalizeChatMessage(message);

  queryClient.setQueryData<MessagesInfinite>(chatKeys.messages(publicId), (prev) => {
    if (!prev || prev.pages.length === 0) {
      return {
        pages: [{ items: [normalized], oldestId: normalized.id, hasMoreBefore: false }],
        pageParams: [undefined],
      };
    }

    const pages = [...prev.pages];
    // Newest window is page 0.
    const first = pages[0];
    const matchIndex = first.items.findIndex(
      (item) =>
        (normalized.clientMessageId && item.clientMessageId === normalized.clientMessageId) ||
        item.id === normalized.id,
    );

    let items: ChatMessage[];
    if (matchIndex >= 0) {
      items = [...first.items];
      const previous = items[matchIndex]!;
      // Explicitly reset transient flags so a confirmed (non-pending) message
      // replacing an optimistic one drops the "sending" state instead of inheriting it.
      items[matchIndex] = normalizeChatMessage({
        ...previous,
        ...normalized,
        pending: normalized.pending ?? false,
        failed: normalized.failed ?? false,
        metadata:
          normalized.id > 0 && normalized.metadata
            ? normalized.metadata
            : (normalized.metadata ?? previous.metadata),
      });
    } else {
      items = [...first.items, normalized];
    }

    pages[0] = { ...first, items };
    return { ...prev, pages };
  });
};

export const markMessageFailedInCache = (
  queryClient: QueryClient,
  publicId: string,
  clientMessageId: string,
) => {
  queryClient.setQueryData<MessagesInfinite>(chatKeys.messages(publicId), (prev) => {
    if (!prev) return prev;
    const pages = prev.pages.map((page) => ({
      ...page,
      items: page.items.map((item) =>
        item.clientMessageId === clientMessageId ? { ...item, pending: false, failed: true } : item,
      ),
    }));
    return { ...prev, pages };
  });
};

export const removeMessageFromCache = (
  queryClient: QueryClient,
  publicId: string,
  predicate: (message: ChatMessage) => boolean,
) => {
  queryClient.setQueryData<MessagesInfinite>(chatKeys.messages(publicId), (prev) => {
    if (!prev) return prev;
    const pages = prev.pages.map((page) => ({
      ...page,
      items: page.items.filter((item) => !predicate(item)),
    }));
    return { ...prev, pages };
  });
};

/** Remove a conversation row from the inbox cache (used for "delete for me"). */
export const removeInboxConversation = (queryClient: QueryClient, publicId: string) => {
  queryClient.setQueryData<InboxInfinite>(chatKeys.inbox(), (prev) => {
    if (!prev) return prev;
    return {
      ...prev,
      pages: prev.pages.map((page) => ({
        ...page,
        items: page.items.filter((item) => item.publicId !== publicId),
      })),
    };
  });
};

/**
 * Bump a conversation's preview/time in the inbox cache and move it toward the top.
 * Pinned / official broadcast rows always stay above regular chats.
 */
export const bumpInboxConversation = (
  queryClient: QueryClient,
  publicId: string,
  patch: Partial<InboxConversation>,
): boolean => {
  let found: InboxConversation | undefined;

  queryClient.setQueryData<InboxInfinite>(chatKeys.inbox(), (prev) => {
    if (!prev) return prev;

    const pagesWithout = prev.pages.map((page) => ({
      ...page,
      items: page.items.filter((item) => {
        if (item.publicId === publicId) {
          found = item;
          return false;
        }
        return true;
      }),
    }));

    if (!found) return prev;

    const updated: InboxConversation = { ...found, ...patch };
    const firstPage = pagesWithout[0] ?? { items: [], hasNextPage: false };
    pagesWithout[0] = {
      ...firstPage,
      items: insertInboxItem(firstPage.items, updated),
    };

    return { ...prev, pages: pagesWithout };
  });

  return Boolean(found);
};

const isAnchoredInboxItem = (item: InboxConversation) =>
  item.kind === "BROADCAST" || item.isPinned;

/** Keep broadcast/pinned chats first; insert a bumped chat right after them. */
const insertInboxItem = (items: InboxConversation[], item: InboxConversation): InboxConversation[] => {
  if (isAnchoredInboxItem(item)) {
    const rest = items.filter((row) => !isAnchoredInboxItem(row));
    const anchored = [item, ...items.filter((row) => isAnchoredInboxItem(row) && row.publicId !== item.publicId)];
    // Broadcast channel always leads other pinned chats.
    anchored.sort((a, b) => {
      if (a.kind === "BROADCAST" && b.kind !== "BROADCAST") return -1;
      if (b.kind === "BROADCAST" && a.kind !== "BROADCAST") return 1;
      return 0;
    });
    return [...anchored, ...rest];
  }

  let insertAt = 0;
  while (insertAt < items.length && isAnchoredInboxItem(items[insertAt]!)) {
    insertAt += 1;
  }

  return [...items.slice(0, insertAt), item, ...items.slice(insertAt)];
};
