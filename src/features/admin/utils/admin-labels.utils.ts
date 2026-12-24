export const ENTRY_CHANNEL_LABELS: Record<string, string> = {
  app: "اپلیکیشن",
  web: "وب",
  unknown: "—",
};

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "مدیر ارشد",
  ADMIN: "مدیر",
  STAFF: "کارشناس",
  SELLER: "فروشنده",
  CUSTOMER: "کاربر",
  VERIFIED_CUSTOMER: "کاربر تأییدشده",
  SERVICE_PROVIDER: "ارائه‌دهنده خدمات",
};

export const ENTITY_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
  SUSPENDED: "معلق",
};

export const APPROVAL_STATUS_LABELS: Record<string, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  CHANGES_REQUESTED: "نیاز به اصلاح",
};

export const CONTENT_STATUS_LABELS: Record<string, string> = {
  DRAFT: "پیش‌نویس",
  PUBLISHED: "منتشر شده",
  ARCHIVED: "بایگانی",
};

export const REPORT_STATUS_LABELS: Record<string, string> = {
  OPEN: "باز",
  IN_PROGRESS: "در حال بررسی",
  RESOLVED: "حل شده",
  DISMISSED: "رد شده",
};

export const REPORT_ENTITY_TYPE_LABELS: Record<string, string> = {
  CLASSIFIED: "آگهی",
  OWNER_PRODUCT: "محصول",
  LISTING: "آگهی/محصول (قدیمی)",
  FEED_ITEM: "فید",
  ARTICLE: "مقاله",
  MEDIA_ASSET: "رسانه",
  REVIEW: "نظر",
  MESSAGE: "پیام",
  USER: "کاربر",
  BUSINESS: "تأمین‌کننده",
  PRODUCT_SUPPLY_REQUEST: "درخواست تأمین محصول",
  INPUTS_SUPPLY_REQUEST: "درخواست تأمین نهاده",
  EQUIPMENT_SUPPLY_REQUEST: "درخواست تأمین تجهیزات",
  SERVICE_REQUEST: "درخواست خدمت",
  SERVICE_OFFERING: "آگهی خدمت",
  SERVICE_PROFILE: "خدمات‌دهنده",
};

export const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: "باز",
  IN_PROGRESS: "در حال بررسی",
  WAITING_USER: "منتظر کاربر",
  RESOLVED: "حل شده",
  CLOSED: "بسته",
};

export const TICKET_PRIORITY_LABELS: Record<string, string> = {
  LOW: "کم",
  MEDIUM: "متوسط",
  HIGH: "بالا",
  URGENT: "فوری",
};

export const TICKET_CATEGORY_LABELS: Record<string, string> = {
  GENERAL: "عمومی",
  LISTING: "آگهی",
  ORDER: "سفارش",
  PAYMENT: "پرداخت",
  TECHNICAL: "فنی",
  ACCOUNT: "حساب کاربری",
};

export const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  SYSTEM: "سیستمی",
  LISTING_APPROVAL: "تأیید آگهی",
  PRODUCT_APPROVAL: "تأیید محصول",
  PROMOTION: "تبلیغات",
  MESSAGE: "پیام",
  ORDER: "سفارش",
  PAYMENT: "پرداخت",
};

export const NOTIFICATION_STATUS_LABELS: Record<string, string> = {
  UNREAD: "خوانده نشده",
  READ: "خوانده شده",
};

export const LISTING_TYPE_LABELS: Record<string, string> = {
  SALE: "فروش",
  SELL: "فروش",
  RENTAL: "اجاره",
  WANTED: "نیازمندی",
  SERVICE: "خدمات",
};

export const VIDEO_STATUS_LABELS: Record<string, string> = {
  pending_upload: "در انتظار آپلود",
  uploading: "در حال آپلود",
  converting: "در حال تبدیل",
  ready: "آماده پخش",
  failed: "ناموفق",
};

export const RESPONSE_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "در دسترس",
  BUSY: "مشغول",
};

export const labelOf = (map: Record<string, string>, value?: string | null) =>
  value ? (map[value] ?? value) : "—";

const STATUS_LABEL_SETS: Record<string, string>[] = [
  ENTITY_STATUS_LABELS,
  CONTENT_STATUS_LABELS,
  REPORT_STATUS_LABELS,
  TICKET_STATUS_LABELS,
  NOTIFICATION_STATUS_LABELS,
  VIDEO_STATUS_LABELS,
];

export const getPersianStatusLabel = (status?: string | null) => {
  if (!status) return "—";
  for (const labels of STATUS_LABEL_SETS) {
    if (status in labels) return labels[status];
  }
  return status;
};
