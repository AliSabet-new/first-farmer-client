export const PAYMENT_PURPOSE_LABELS: Record<string, string> = {
  WALLET_TOPUP: "شارژ کیف پول",
  LISTING_PROMOTION: "ارتقای آگهی",
  SUPPLY_REQUEST_PROMOTION: "ارتقای درخواست",
  SUPPLIER_RFP_PACK: "بسته سهمیه",
  SUPPLY_ACCEPT_FEE: "کارمزد پذیرش",
  SUPPLY_CONTRACT_DEPOSIT: "بیعانه قرارداد",
  SUPPLY_FINAL_PAYMENT: "پرداخت نهایی",
  TRUST_FEATURED_FEE: "اعتبار ویژه",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "در انتظار",
  PAID: "موفق",
  FAILED: "ناموفق",
  CANCELLED: "لغو شده",
  EXPIRED: "منقضی",
};

export const FULFILLMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "در انتظار تکمیل",
  COMPLETED: "تکمیل شده",
  FAILED: "تکمیل ناموفق",
  SKIPPED: "فقط شارژ کیف پول",
};

export const TX_TYPE_LABELS: Record<string, string> = {
  DEPOSIT: "واریز",
  WITHDRAW: "برداشت",
  PURCHASE: "خرید",
  REFUND: "بازگشت وجه",
  ADJUSTMENT: "تعدیل",
  HOLD: "بلوکه",
  RELEASE: "آزادسازی",
  FORFEIT: "ضبط",
  PAYOUT: "پرداخت به ذی‌نفع",
  BONUS_CREDIT: "هدیه دعوت",
};

export const HOLD_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "فعال",
  RELEASED: "آزاد شده",
  FORFEITED: "ضبط شده",
};

export const HOLD_REASON_LABELS: Record<string, string> = {
  SUPPLIER_COLLATERAL: "ضمانت تأمین‌کننده",
  CONTRACT_DEPOSIT: "بیعانه قرارداد",
  CONTRACT_FINAL: "تسویه نهایی",
  PLATFORM_RESERVE: "رزرو پلتفرم",
  OTHER: "سایر",
};

export const INVOICE_STATUS_LABELS: Record<string, string> = {
  ISSUED: "صادر شده",
  VOID: "باطل",
};

export const INVOICE_SOURCE_LABELS: Record<string, string> = {
  PAYMENT: "پرداخت درگاه",
  WALLET_PURCHASE: "خرید کیف پول",
  ADMIN_ADJUST: "تعدیل ادمین",
  MANUAL: "دستی",
};

export const labelOf = (map: Record<string, string>, value?: string | null) =>
  (value && map[value]) || value || "—";

export const toman = (value?: number | null) => {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return `${Number(value).toLocaleString("fa-IR")} تومان`;
};

export const personName = (row: { userFirstName?: string | null; userLastName?: string | null; userPhone?: string | null }) => {
  const name = `${row.userFirstName ?? ""} ${row.userLastName ?? ""}`.trim();
  return name || row.userPhone || "—";
};
