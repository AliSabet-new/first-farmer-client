"use client";

import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api, apiForm } from "@/lib/api-client";

import { chatKeys } from "@/features/chat/api/chat.keys";
import {
  bumpInboxConversation,
  markMessageFailedInCache,
  removeInboxConversation,
  removeMessageFromCache,
  upsertMessageInCache,
} from "@/features/chat/api/chat.cache";
import { messagePreview } from "@/features/chat/api/chat.utils";
import type {
  ChatMessage,
  ConversationDetail,
  ConversationDetailApiResponse,
  MessageApiResponse,
} from "@/features/chat/api/chat.types";

const newClientId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

type SendTextArgs = { body: string };
type SendImageArgs = { file: File; body?: string };

export const useSendMessage = (publicId: string, currentUserId?: number) => {
  const queryClient = useQueryClient();

  const refreshInbox = useCallback(
    (message: ChatMessage) => {
      bumpInboxConversation(queryClient, publicId, {
        lastMessageId: message.id,
        lastMessageAt: message.createdAt,
        lastMessagePreview: messagePreview(message),
      });
    },
    [queryClient, publicId],
  );

  const sendText = useMutation({
    mutationFn: async ({ body }: SendTextArgs) => {
      const clientMessageId = newClientId();
      const optimistic: ChatMessage = {
        id: -Date.now(),
        senderUserId: currentUserId ?? null,
        kind: "TEXT",
        body,
        metadata: null,
        replyToId: null,
        clientMessageId,
        editedAt: null,
        createdAt: new Date().toISOString(),
        pending: true,
      };

      upsertMessageInCache(queryClient, publicId, optimistic);

      try {
        const response = await api.post<MessageApiResponse>(
          `/conversations/mine/${publicId}/messages`,
          { body: { body, kind: "TEXT", clientMessageId } },
        );
        const saved = response.data;
        upsertMessageInCache(queryClient, publicId, { ...saved, clientMessageId });
        refreshInbox(saved);
        return saved;
      } catch (error) {
        markMessageFailedInCache(queryClient, publicId, clientMessageId);
        throw error;
      }
    },
  });

  const sendImage = useMutation({
    mutationFn: async ({ file, body }: SendImageArgs) => {
      const clientMessageId = newClientId();
      const previewUrl = URL.createObjectURL(file);
      const optimistic: ChatMessage = {
        id: -Date.now(),
        senderUserId: currentUserId ?? null,
        kind: "ATTACHMENT",
        body: body?.trim() || null,
        metadata: {
          filePath: previewUrl,
          fileName: file.name,
          mimeType: file.type || "image/*",
          size: file.size,
          localPreview: true,
        },
        replyToId: null,
        clientMessageId,
        editedAt: null,
        createdAt: new Date().toISOString(),
        pending: true,
      };

      upsertMessageInCache(queryClient, publicId, optimistic);

      try {
        const formData = new FormData();
        formData.append("file", file);
        if (body?.trim()) formData.append("body", body.trim());
        formData.append("clientMessageId", clientMessageId);

        const response = await apiForm.post<MessageApiResponse>(
          `/conversations/mine/${publicId}/messages/attachments`,
          { body: formData },
        );
        const saved = response.data;
        upsertMessageInCache(queryClient, publicId, { ...saved, clientMessageId });
        refreshInbox(saved);
        return saved;
      } catch (error) {
        markMessageFailedInCache(queryClient, publicId, clientMessageId);
        throw error;
      } finally {
        URL.revokeObjectURL(previewUrl);
      }
    },
  });

  return { sendText, sendImage };
};

export const useMarkConversationRead = (publicId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (lastReadMessageId: number) => {
      await api.patch(`/conversations/mine/${publicId}/read`, {
        body: { lastReadMessageId },
      });
      return lastReadMessageId;
    },
    onMutate: (lastReadMessageId) => {
      bumpInboxConversation(queryClient, publicId, { unreadCount: 0, lastReadMessageId });
      queryClient.setQueryData<ConversationDetail>(chatKeys.detail(publicId), (prev) =>
        prev ? { ...prev, unreadCount: 0, lastReadMessageId } : prev,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
    },
  });
};

export const useHideConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (publicId: string) => {
      await api.delete(`/conversations/mine/${publicId}`);
      return publicId;
    },
    onSuccess: (publicId) => {
      removeInboxConversation(queryClient, publicId);
      queryClient.removeQueries({ queryKey: chatKeys.messages(publicId) });
      queryClient.removeQueries({ queryKey: chatKeys.detail(publicId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
    },
  });
};

export const useDeleteMessage = (publicId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messageId: number) => {
      await api.delete(`/conversations/mine/${publicId}/messages/${messageId}`);
      return messageId;
    },
    onSuccess: (messageId) => {
      removeMessageFromCache(queryClient, publicId, (message) => message.id === messageId);
      queryClient.invalidateQueries({ queryKey: chatKeys.inbox() });
      queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(publicId) });
    },
  });
};

type StartDirectArgs = { targetUserId: number };
type StartContextArgs = {
  targetUserId: number;
  contextType: "CLASSIFIED" | "OWNER_PRODUCT";
  contextId: number;
};

export const useStartConversation = () => {
  const queryClient = useQueryClient();

  const startDirect = useMutation({
    mutationFn: async ({ targetUserId }: StartDirectArgs) => {
      const response = await api.post<ConversationDetailApiResponse>("/conversations/direct", {
        body: { targetUserId },
      });
      return response.data;
    },
    onSuccess: (detail) => {
      queryClient.setQueryData(chatKeys.detail(detail.publicId), detail);
      queryClient.invalidateQueries({ queryKey: chatKeys.inbox() });
    },
  });

  const startContext = useMutation({
    mutationFn: async ({ targetUserId, contextType, contextId }: StartContextArgs) => {
      const response = await api.post<ConversationDetailApiResponse>("/conversations/context", {
        body: { targetUserId, contextType, contextId },
      });
      return response.data;
    },
    onSuccess: (detail) => {
      queryClient.setQueryData(chatKeys.detail(detail.publicId), detail);
      queryClient.invalidateQueries({ queryKey: chatKeys.inbox() });
    },
  });

  return { startDirect, startContext };
};
