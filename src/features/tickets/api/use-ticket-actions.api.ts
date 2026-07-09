"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import { ticketKeys } from "@/features/tickets/api/ticket.keys";
import type {
  CreateTicketPayload,
  TicketDetailApiResponse,
} from "@/features/tickets/api/ticket.types";

export const useCreateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateTicketPayload) => {
      const response = await api.post<TicketDetailApiResponse, CreateTicketPayload>("/tickets", {
        body: payload,
      });
      if (response.status !== "success" || !response.data) {
        throw new Error(response.message || "ثبت تیکت ناموفق بود.");
      }
      return response.data;
    },
    onSuccess: async () => {
      toast.success("تیکت شما ثبت شد. به زودی پاسخ می‌دهیم.");
      await queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ثبت تیکت"),
  });
};

export const useSendTicketMessage = (ticketId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: string) => {
      const response = await api.post<TicketDetailApiResponse, { body: string }>(
        `/tickets/${ticketId}/messages`,
        { body: { body } },
      );
      if (response.status !== "success" || !response.data) {
        throw new Error(response.message || "ارسال پیام ناموفق بود.");
      }
      return response.data;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(ticketKeys.detail(ticketId), data);
      await queryClient.invalidateQueries({ queryKey: ticketKeys.mine() });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ارسال پیام"),
  });
};

export const useCloseTicket = (ticketId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.patch<TicketDetailApiResponse>(`/tickets/${ticketId}/close`);
      if (response.status !== "success" || !response.data) {
        throw new Error(response.message || "بستن تیکت ناموفق بود.");
      }
      return response.data;
    },
    onSuccess: async (data) => {
      toast.success("تیکت بسته شد.");
      queryClient.setQueryData(ticketKeys.detail(ticketId), data);
      await queryClient.invalidateQueries({ queryKey: ticketKeys.mine() });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در بستن تیکت"),
  });
};
