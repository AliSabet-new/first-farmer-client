"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import { ticketKeys } from "@/features/tickets/api/ticket.keys";
import type { TicketDetailApiResponse } from "@/features/tickets/api/ticket.types";

export const useTicketDetail = (ticketId: number | null) =>
  useQuery({
    queryKey: ticketKeys.detail(ticketId ?? 0),
    enabled: ticketId != null && ticketId > 0,
    queryFn: async () => {
      const response = await api.get<TicketDetailApiResponse>(`/tickets/mine/${ticketId}`);
      if (!response.data) throw new Error("تیکت یافت نشد.");
      return response.data;
    },
    refetchInterval: 12_000,
    staleTime: 5_000,
  });
