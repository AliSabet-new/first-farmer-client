import { SearchSelect } from "@/components/search-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { digitsOnly, formatGroupedDigits } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type AdminSelectFieldProps = {
  label: string;
  value: string | null;
  onChange?: (value: string | null, option?: { value: string; label: string }) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSearchChange?: (query: string) => void;
  filterLocally?: boolean;
  displayLabel?: string | null;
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
  onSearchChange,
  filterLocally,
  displayLabel,
}: AdminSelectFieldProps) => (
  <SearchSelect
    label={label}
    value={value}
    onChange={(next, item) =>
      onChange?.(next as string, item ? { value: String(item.value), label: String(item.label) } : undefined)
    }
    data={options}
    disabled={disabled}
    isLoading={isLoading}
    onOpenChange={onOpenChange}
    onSearchChange={onSearchChange}
    filterLocally={filterLocally}
    displayLabel={displayLabel}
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

type AdminPriceFieldProps = {
  label: string;
  /** Raw digits-only (or empty) value stored by the parent. */
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  hint?: string | null;
};

/** Currency input with thousand separators (1,250,000). Parent keeps digits-only. */
export const AdminPriceField = ({
  label,
  value,
  onChange,
  placeholder = "مثلاً 1,250,000",
  disabled,
  className,
  hint,
}: AdminPriceFieldProps) => (
  <div className={cn("space-y-2", className)}>
    <Label>{label}</Label>
    <Input
      type="text"
      inputMode="numeric"
      dir="ltr"
      disabled={disabled}
      placeholder={placeholder}
      value={formatGroupedDigits(value)}
      autoComplete="off"
      className="tabular-nums"
      onChange={(event) => onChange(digitsOnly(event.target.value))}
    />
    {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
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
  { value: "CLASSIFIED", label: "آگهی" },
  { value: "OWNER_PRODUCT", label: "محصول" },
  { value: "LISTING", label: "آگهی/محصول (قدیمی)" },
  { value: "FEED_ITEM", label: "فید" },
  { value: "ARTICLE", label: "مقاله" },
  { value: "MEDIA_ASSET", label: "رسانه" },
  { value: "REVIEW", label: "نظر" },
  { value: "MESSAGE", label: "پیام" },
  { value: "USER", label: "کاربر" },
  { value: "BUSINESS", label: "تأمین‌کننده" },
  { value: "PRODUCT_SUPPLY_REQUEST", label: "درخواست تأمین محصول" },
  { value: "INPUTS_SUPPLY_REQUEST", label: "درخواست تأمین نهاده" },
  { value: "EQUIPMENT_SUPPLY_REQUEST", label: "درخواست تأمین تجهیزات" },
  { value: "SERVICE_REQUEST", label: "درخواست خدمت" },
  { value: "SERVICE_OFFERING", label: "آگهی خدمت" },
  { value: "SERVICE_PROFILE", label: "خدمات‌دهنده" },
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
  { value: "EVENT", label: "رویداد" },
] as const;

export const VIDEO_STATUS_OPTIONS = [
  { value: "pending_upload", label: "در انتظار آپلود" },
  { value: "uploading", label: "در حال آپلود" },
  { value: "converting", label: "در حال تبدیل" },
  { value: "ready", label: "آماده" },
  { value: "failed", label: "ناموفق" },
] as const;
