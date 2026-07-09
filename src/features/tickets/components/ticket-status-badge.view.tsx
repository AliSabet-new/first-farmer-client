"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import {
  TICKET_STATUS_LABELS,
  ticketStatusTone,
} from "@/features/tickets/api/ticket.utils";

type Props = {
  status: string;
  className?: string;
};

export const TicketStatusBadge = ({ status, className }: Props) => (
  <Badge variant={ticketStatusTone(status)} className={cn("text-[10px] font-medium", className)}>
    {TICKET_STATUS_LABELS[status as keyof typeof TICKET_STATUS_LABELS] ?? status}
  </Badge>
);
