import type { TicketStatus } from "@/features/tickets/api/ticket.types";

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "باز",
  IN_PROGRESS: "در حال بررسی",
  WAITING_USER: "منتظر پاسخ شما",
  RESOLVED: "حل شده",
  CLOSED: "بسته شده",
};

export const TICKET_PRIORITY_LABELS = {
  LOW: "کم",
  MEDIUM: "متوسط",
  HIGH: "بالا",
  URGENT: "فوری",
} as const;

export const TICKET_CATEGORY_LABELS = {
  GENERAL: "عمومی",
  LISTING: "آگهی",
  ORDER: "سفارش",
  PAYMENT: "پرداخت",
  TECHNICAL: "فنی",
  ACCOUNT: "حساب کاربری",
} as const;

export const TICKET_CATEGORY_OPTIONS = Object.entries(TICKET_CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const TICKET_PRIORITY_OPTIONS = Object.entries(TICKET_PRIORITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const isTicketClosed = (status?: string | null) =>
  status === "CLOSED" || status === "RESOLVED";

export const ticketStatusTone = (
  status?: string | null,
): "default" | "secondary" | "outline" => {
  switch (status) {
    case "OPEN":
      return "default";
    case "IN_PROGRESS":
      return "secondary";
    case "WAITING_USER":
      return "outline";
    case "RESOLVED":
    case "CLOSED":
      return "secondary";
    default:
      return "outline";
  }
};

export const ticketNeedsUserAttention = (status?: string | null) =>
  status === "WAITING_USER" || status === "OPEN";
