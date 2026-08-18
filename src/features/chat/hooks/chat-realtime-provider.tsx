"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useSocketContext } from "@/providers/socket-provider";

import { chatKeys } from "@/features/chat/api/chat.keys";
import { bumpInboxConversation, upsertMessageInCache } from "@/features/chat/api/chat.cache";
import { messagePreview } from "@/features/chat/api/chat.utils";
import type {
  ConversationDetail,
  ConversationRealtimeMessage,
  ConversationRealtimeRead,
  ConversationRealtimeTyping,
} from "@/features/chat/api/chat.types";

const WS_EVENTS = {
  MESSAGE: "conversation:message",
  READ: "conversation:read",
  UNREAD_COUNT: "conversation:unread-count",
  TYPING: "conversation:typing",
  VIEWING: "conversation:viewing",
} as const;

/** Auto-clear a typing indicator this long after the last "typing" ping. */
const TYPING_TTL_MS = 6000;

type TypingState = Record<string, number[]>;

type ChatSocketContextValue = {
  connected: boolean;
  emitTyping: (publicId: string, isTyping: boolean) => void;
  setActiveConversation: (publicId: string | null) => void;
  typingByConversation: TypingState;
};

const ChatSocketContext = createContext<ChatSocketContextValue | null>(null);

export const ChatRealtimeProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  // Reuse the single authenticated app socket (cookie-based auth) instead of
  // opening a second connection — the httpOnly cookie can't be read client-side.
  const {
    socket: { on, emit, connected },
  } = useSocketContext();
  const [typing, setTyping] = useState<TypingState>({});
  const timeoutsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const activeConversationRef = useRef<string | null>(null);

  const removeTypingUser = useCallback((publicId: string, userId: number) => {
    setTyping((prev) => {
      const list = prev[publicId];
      if (!list || !list.includes(userId)) return prev;
      return { ...prev, [publicId]: list.filter((id) => id !== userId) };
    });
  }, []);

  const addTypingUser = useCallback(
    (publicId: string, userId: number) => {
      setTyping((prev) => {
        const list = prev[publicId] ?? [];
        if (list.includes(userId)) return prev;
        return { ...prev, [publicId]: [...list, userId] };
      });

      const key = `${publicId}:${userId}`;
      const existing = timeoutsRef.current.get(key);
      if (existing) clearTimeout(existing);
      const timeout = setTimeout(() => {
        removeTypingUser(publicId, userId);
        timeoutsRef.current.delete(key);
      }, TYPING_TTL_MS);
      timeoutsRef.current.set(key, timeout);
    },
    [removeTypingUser],
  );

  useEffect(() => {
    const timeouts = timeoutsRef.current;
    return () => {
      timeouts.forEach((timeout) => clearTimeout(timeout));
      timeouts.clear();
    };
  }, []);

  useEffect(() => {
    if (!connected) return;

    const offMessage = on<ConversationRealtimeMessage>(WS_EVENTS.MESSAGE, (payload) => {
      if (!payload?.message || !payload.publicId) return;

      upsertMessageInCache(queryClient, payload.publicId, payload.message);

      const viewing = activeConversationRef.current === payload.publicId;
      const hasInboxRow = bumpInboxConversation(queryClient, payload.publicId, {
        lastMessageId: payload.message.id,
        lastMessageAt: payload.message.createdAt,
        lastMessagePreview: messagePreview(payload.message),
        ...(viewing ? { unreadCount: 0, lastReadMessageId: payload.message.id } : {}),
      });

      if (viewing) {
        queryClient.setQueryData<ConversationDetail>(chatKeys.detail(payload.publicId), (prev) =>
          prev ? { ...prev, unreadCount: 0, lastReadMessageId: payload.message.id } : prev,
        );
      } else {
        if (!hasInboxRow) {
          queryClient.invalidateQueries({ queryKey: chatKeys.inbox() });
        }
        queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
      }

      // A delivered message means the sender stopped typing.
      if (typeof payload.message.senderUserId === "number") {
        removeTypingUser(payload.publicId, payload.message.senderUserId);
      }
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

    const offTyping = on<ConversationRealtimeTyping>(WS_EVENTS.TYPING, (payload) => {
      if (!payload?.publicId || typeof payload.userId !== "number") return;
      if (payload.isTyping) addTypingUser(payload.publicId, payload.userId);
      else removeTypingUser(payload.publicId, payload.userId);
    });

    return () => {
      offMessage();
      offRead();
      offUnread();
      offTyping();
    };
  }, [connected, on, queryClient, addTypingUser, removeTypingUser]);

  const emitTyping = useCallback(
    (publicId: string, isTyping: boolean) => {
      // Skip when the socket isn't ready yet — typing pings are non-critical and
      // emitting while disconnected only produces noisy console warnings.
      if (!connected) return;
      emit(WS_EVENTS.TYPING, { publicId, isTyping });
    },
    [connected, emit],
  );

  const setActiveConversation = useCallback(
    (publicId: string | null) => {
      const previous = activeConversationRef.current;
      if (previous && previous !== publicId && connected) {
        emit(WS_EVENTS.VIEWING, { publicId: previous, viewing: false });
      }
      activeConversationRef.current = publicId;
      if (publicId && connected) {
        emit(WS_EVENTS.VIEWING, { publicId, viewing: true });
      }
    },
    [connected, emit],
  );

  useEffect(() => {
    if (!connected) return;
    const publicId = activeConversationRef.current;
    if (publicId) emit(WS_EVENTS.VIEWING, { publicId, viewing: true });
  }, [connected, emit]);

  return (
    <ChatSocketContext.Provider
      value={{ connected, emitTyping, setActiveConversation, typingByConversation: typing }}
    >
      {children}
    </ChatSocketContext.Provider>
  );
};

const NOOP_VALUE: ChatSocketContextValue = {
  connected: false,
  emitTyping: () => {},
  setActiveConversation: () => {},
  typingByConversation: {},
};

export const useChatSocket = (): ChatSocketContextValue =>
  useContext(ChatSocketContext) ?? NOOP_VALUE;

/** Typing user ids for a single conversation (empty array when nobody is typing). */
export const useConversationTyping = (publicId: string): number[] => {
  const { typingByConversation } = useChatSocket();
  return typingByConversation[publicId] ?? [];
};
