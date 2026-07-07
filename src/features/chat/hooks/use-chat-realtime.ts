"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useSocket } from "@/hooks/socket/use-socket";
import { getAuthToken } from "@/lib/auth-token";

import { chatKeys } from "@/features/chat/api/chat.keys";
import { bumpInboxConversation, upsertMessageInCache } from "@/features/chat/api/chat.cache";
import { messagePreview } from "@/features/chat/api/chat.utils";
import type {
  ConversationRealtimeMessage,
  ConversationRealtimeRead,
} from "@/features/chat/api/chat.types";

const WS_EVENTS = {
  MESSAGE: "conversation:message",
  READ: "conversation:read",
  UNREAD_COUNT: "conversation:unread-count",
} as const;

/**
 * Single global subscription to conversation websocket events.
 * Mount once (via ChatRealtimeProvider) so message/read/unread pushes update
 * every react-query cache in real time.
 */
export const useChatRealtime = () => {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    setToken(getAuthToken());
    const handler = () => setToken(getAuthToken());
    window.addEventListener("token-changed", handler);
    return () => window.removeEventListener("token-changed", handler);
  }, []);

  const { on, connected } = useSocket({
    connectionType: "broadcast",
    autoConnect: Boolean(token),
    withCredentials: true,
    handshake: { token: token || undefined },
  });

  useEffect(() => {
    if (!connected) return;

    const offMessage = on<ConversationRealtimeMessage>(WS_EVENTS.MESSAGE, (payload) => {
      if (!payload?.message || !payload.publicId) return;

      upsertMessageInCache(queryClient, payload.publicId, payload.message);

      const hasInboxRow = bumpInboxConversation(queryClient, payload.publicId, {
        lastMessageId: payload.message.id,
        lastMessageAt: payload.message.createdAt,
        lastMessagePreview: messagePreview(payload.message),
      });

      // New conversation not yet in the inbox cache → refetch inbox.
      if (!hasInboxRow) {
        queryClient.invalidateQueries({ queryKey: chatKeys.inbox() });
      }

      queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
    });

    const offRead = on<ConversationRealtimeRead>(WS_EVENTS.READ, (payload) => {
      if (!payload?.publicId) return;
      bumpInboxConversation(queryClient, payload.publicId, {
        unreadCount: payload.unreadCount,
        lastReadMessageId: payload.lastReadMessageId,
      });
    });

    const offUnread = on<{ unread: number }>(WS_EVENTS.UNREAD_COUNT, (payload) => {
      if (typeof payload?.unread === "number") {
        queryClient.setQueryData(chatKeys.unread(), payload.unread);
      }
    });

    return () => {
      offMessage();
      offRead();
      offUnread();
    };
  }, [connected, on, queryClient]);
};
