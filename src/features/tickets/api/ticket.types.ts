import type { ApiResponse } from "@/features/admin/api/admin.types";

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "WAITING_USER" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TicketCategory =
  | "GENERAL"
  | "LISTING"
  | "ORDER"
  | "PAYMENT"
  | "TECHNICAL"
  | "ACCOUNT";

export type TicketMessage = {
  id: number;
  senderId: number;
  body: string;
  isInternal?: boolean;
  createdAt: string;
};

export type TicketSummary = {
  id: number;
  ticketNumber: string;
  userId: number;
  assignedToId?: number | null;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
};

export type TicketDetail = TicketSummary & {
  relatedOrderId?: number | null;
  relatedClassifiedListingId?: number | null;
  relatedOwnerProductId?: number | null;
  closedAt?: string | null;
  messages: TicketMessage[];
};

export type TicketPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type TicketListPayload = {
  data: TicketSummary[];
  pagination: TicketPagination;
};

export type TicketListApiResponse = ApiResponse<TicketListPayload>;
export type TicketDetailApiResponse = ApiResponse<TicketDetail>;
export type CreateTicketPayload = {
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  body: string;
};
