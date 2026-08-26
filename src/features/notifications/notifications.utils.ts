import {
  Bell,
  BadgeCheck,
  ClipboardList,
  CreditCard,
  FileCheck2,
  Handshake,
  MessageSquare,
  Package,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { NotificationType } from "@/features/notifications/api/notifications.types";

type NotificationVisual = {
  icon: LucideIcon;
  label: string;
  tone: "primary" | "success" | "warning" | "info" | "muted";
};

const VISUALS: Record<NotificationType, NotificationVisual> = {
  ORDER: { icon: ShoppingBag, label: "سفارش", tone: "primary" },
  ORDER_STATUS: { icon: Truck, label: "وضعیت سفارش", tone: "info" },
  PAYMENT: { icon: CreditCard, label: "پرداخت", tone: "success" },
  VENDOR_APPROVAL: { icon: Store, label: "تأیید فروشگاه", tone: "success" },
  PRODUCT_APPROVAL: { icon: Package, label: "تأیید محصول", tone: "success" },
  LISTING_APPROVAL: { icon: Tag, label: "تأیید آگهی", tone: "success" },
  COMMENT_APPROVAL: { icon: BadgeCheck, label: "تأیید دیدگاه", tone: "success" },
  RATING: { icon: Star, label: "امتیاز", tone: "warning" },
  SYSTEM: { icon: Bell, label: "سیستمی", tone: "muted" },
  PROMOTION: { icon: Tag, label: "پیشنهاد ویژه", tone: "warning" },
  MESSAGE: { icon: MessageSquare, label: "پیام", tone: "info" },
  BUSINESS_APPLICATION: { icon: Store, label: "درخواست کسب‌وکار", tone: "info" },
  PRODUCT_SUPPLY_REQUEST: { icon: ClipboardList, label: "درخواست تأمین", tone: "info" },
  PRODUCT_SUPPLY_BID: { icon: FileCheck2, label: "پیشنهاد تأمین", tone: "primary" },
  PRODUCT_SUPPLY_ORDER: { icon: Handshake, label: "قرارداد تأمین", tone: "success" },
  INPUTS_SUPPLY_REQUEST: { icon: ClipboardList, label: "درخواست نهاده", tone: "info" },
  INPUTS_SUPPLY_BID: { icon: FileCheck2, label: "پیشنهاد نهاده", tone: "primary" },
  INPUTS_SUPPLY_ORDER: { icon: Handshake, label: "قرارداد نهاده", tone: "success" },
};

const FALLBACK: NotificationVisual = { icon: Bell, label: "اعلان", tone: "muted" };

export const getNotificationVisual = (type: NotificationType): NotificationVisual =>
  VISUALS[type] ?? FALLBACK;

export const notificationToneClass: Record<NotificationVisual["tone"], string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-emerald-50 text-emerald-600",
  warning: "bg-amber-50 text-amber-600",
  info: "bg-sky-50 text-sky-600",
  muted: "bg-muted text-muted-foreground",
};
