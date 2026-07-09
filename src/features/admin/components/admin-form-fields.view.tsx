import { SearchSelect } from "@/components/search-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type AdminSelectFieldProps = {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const AdminSelectField = ({
  label,
  value,
  onChange,
  options,
  placeholder = "یک گزینه انتخاب کنید",
  disabled = false,
  isLoading = false,
  onOpenChange,
}: AdminSelectFieldProps) => (
  <SearchSelect
    label={label}
    value={value}
    onChange={(next) => onChange(next as string)}
    data={options}
    disabled={disabled}
    isLoading={isLoading}
    onOpenChange={onOpenChange}
    config={{
      valueField: "value",
      searchFields: ["label"],
      getOptionLabel: (item) => item.label,
    }}
    placeholder={placeholder}
    emptyState="نتیجه‌ای یافت نشد"
    searchPlaceholder="جستجو..."
  />
);

type AdminTextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  dir?: "rtl" | "ltr";
};

export const AdminTextField = ({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  dir = "rtl",
}: AdminTextFieldProps) => (
  <div className="space-y-2">
    <Label>{label}</Label>
    <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} disabled={disabled} dir={dir} />
  </div>
);

type AdminTextareaFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;
};

export const AdminTextareaField = ({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  rows = 4,
}: AdminTextareaFieldProps) => (
  <div className="space-y-2">
    <Label>{label}</Label>
    <Textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} disabled={disabled} rows={rows} />
  </div>
);

export const APPROVAL_OPTIONS = [
  { value: "PENDING", label: "در انتظار بررسی" },
  { value: "APPROVED", label: "تأیید شده" },
  { value: "REJECTED", label: "رد شده" },
] as const;

export const ENTITY_STATUS_OPTIONS = [
  { value: "ACTIVE", label: "فعال" },
  { value: "INACTIVE", label: "غیرفعال" },
] as const;

export const CONTENT_STATUS_OPTIONS = [
  { value: "DRAFT", label: "پیش‌نویس" },
  { value: "PUBLISHED", label: "منتشر شده" },
  { value: "ARCHIVED", label: "بایگانی" },
] as const;

export const REPORT_STATUS_OPTIONS = [
  { value: "OPEN", label: "باز" },
  { value: "IN_PROGRESS", label: "در حال بررسی" },
  { value: "RESOLVED", label: "حل شده" },
  { value: "DISMISSED", label: "رد شده" },
] as const;

export const REPORT_ENTITY_TYPE_OPTIONS = [
  { value: "LISTING", label: "آگهی / محصول" },
  { value: "FEED_ITEM", label: "فید" },
  { value: "ARTICLE", label: "مقاله" },
  { value: "MEDIA_ASSET", label: "رسانه" },
  { value: "REVIEW", label: "نظر" },
  { value: "MESSAGE", label: "پیام" },
  { value: "USER", label: "کاربر" },
] as const;

export const TICKET_STATUS_OPTIONS = [
  { value: "OPEN", label: "باز" },
  { value: "IN_PROGRESS", label: "در حال بررسی" },
  { value: "WAITING_USER", label: "منتظر کاربر" },
  { value: "RESOLVED", label: "حل شده" },
  { value: "CLOSED", label: "بسته" },
] as const;

export const TICKET_PRIORITY_OPTIONS = [
  { value: "LOW", label: "کم" },
  { value: "MEDIUM", label: "متوسط" },
  { value: "HIGH", label: "بالا" },
  { value: "URGENT", label: "فوری" },
] as const;

export const NOTIFICATION_TYPE_OPTIONS = [
  { value: "SYSTEM", label: "سیستمی" },
  { value: "LISTING_APPROVAL", label: "تأیید آگهی" },
  { value: "PRODUCT_APPROVAL", label: "تأیید محصول" },
  { value: "PROMOTION", label: "تبلیغات" },
  { value: "MESSAGE", label: "پیام" },
  { value: "ORDER", label: "سفارش" },
  { value: "PAYMENT", label: "پرداخت" },
] as const;

export const CATEGORY_DOMAIN_OPTIONS = [
  { value: "CLASSIFIED", label: "آگهی" },
  { value: "OWNER_PRODUCT", label: "محصول" },
  { value: "ARTICLE", label: "مقاله" },
  { value: "EVENT", label: "رویداد" },
] as const;

export const VIDEO_STATUS_OPTIONS = [
  { value: "pending_upload", label: "در انتظار آپلود" },
  { value: "uploading", label: "در حال آپلود" },
  { value: "converting", label: "در حال تبدیل" },
  { value: "ready", label: "آماده" },
  { value: "failed", label: "ناموفق" },
] as const;
