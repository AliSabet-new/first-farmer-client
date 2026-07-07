"use client";

import { useChatRealtime } from "@/features/chat/hooks/use-chat-realtime";

/** Mount once (inside the query provider) to keep chat caches live via websocket. */
export const ChatRealtimeProvider = () => {
  useChatRealtime();
  return null;
};
