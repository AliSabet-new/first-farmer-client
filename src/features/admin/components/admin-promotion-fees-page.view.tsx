"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { digitsOnly, formatCurrency, formatGroupedDigits } from "@/lib/format-currency";
import type {
  PromotionEntityFees,
  PromotionFeeQuote,
  PromotionFeesData,
  PromotionPackageFee,
} from "@/features/profile/listings/manage/listing-manage.types";

type PromotionFeesResponse = {
  value: PromotionFeesData;
};

const ENTITY_SECTIONS: Array<{ key: keyof PromotionFeesData; title: string }> = [
  { key: "classified", title: "آگهی" },
  { key: "ownerProduct", title: "محصول" },
  { key: "business", title: "تأمین‌کننده / خدمات" },
  { key: "equipmentOffering", title: "پهپاد و کمباین" },
];

const FEE_ROWS: Array<{ key: "upgrade" | "discount" | "quickSale"; label: string }> = [
  { key: "upgrade", label: "ارتقاء" },
  { key: "discount", label: "تخفیف و ارتقاء (تعرفه)" },
  { key: "quickSale", label: "فروش فوری" },
];

const PACKAGE_DAYS = [3, 5, 7] as const;

const toDigits = (value: number | null | undefined) => {
  if (value == null || !Number.isFinite(value) || value < 0) return "";
  return String(Math.round(value));
};

const toAmount = (digits: string) => {
  const cleaned = digitsOnly(digits);
  if (!cleaned) return 0;
  return Number(cleaned) || 0;
};

export const AdminPromotionFeesPage = () => {
  const queryClient = useQueryClient();

  const feesQuery = useQuery({
    queryKey: ["admin", "platform-settings", "promotion-fees"],
    queryFn: async () => {
      const response = await adminApi.get<PromotionFeesResponse>("platform-settings/promotion-fees");
      return response.data.value;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (partial: Record<string, unknown>) =>
      adminApi.patch("platform-settings/promotion-fees", partial),
    onSuccess: async () => {
      toast.success("تعرفه‌ها ذخیره شد");
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "promotion-fees"] });
      await queryClient.invalidateQueries({ queryKey: ["listing-promotions"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const fees = feesQuery.data;

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="تعرفه ارتقاء"
        description="قیمت اصلی، تخفیف و مبلغ نهایی برای هر نوع ارتقاء — شامل فروش ویژه (روزانه و بسته‌ها)"
        action={
          <Link href="/admin/promotions" className="text-sm text-muted-foreground hover:text-foreground">
            بازگشت به ارتقاء
          </Link>
        }
      />

      {feesQuery.isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : null}

      {fees ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {ENTITY_SECTIONS.map(({ key, title }) => (
            <EntityFeesCard
              key={`${key}-${feesQuery.dataUpdatedAt}`}
              title={title}
              fees={fees[key] as PromotionEntityFees}
              onSave={(partial) => updateMutation.mutate({ [key]: partial })}
              isPending={updateMutation.isPending}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
};

type QuoteDraft = {
  listAmount: string;
  amount: string;
};

const EntityFeesCard = ({
  title,
  fees,
  onSave,
  isPending,
}: {
  title: string;
  fees: PromotionEntityFees;
  onSave: (partial: Record<string, unknown>) => void;
  isPending: boolean;
}) => {
  const [upgrade, setUpgrade] = useState<QuoteDraft>(() => quoteToDraft(fees.upgrade));
  const [discount, setDiscount] = useState<QuoteDraft>(() => quoteToDraft(fees.discount));
  const [quickSale, setQuickSale] = useState<QuoteDraft>(() => quoteToDraft(fees.quickSale));
  const [specialPerDay, setSpecialPerDay] = useState<QuoteDraft>(() =>
    quoteToDraft(fees.specialSalePerDay),
  );
  const [packages, setPackages] = useState<Record<number, QuoteDraft>>(() =>
    packagesToDraft(fees.specialSalePackages),
  );

  useEffect(() => {
    setUpgrade(quoteToDraft(fees.upgrade));
    setDiscount(quoteToDraft(fees.discount));
    setQuickSale(quoteToDraft(fees.quickSale));
    setSpecialPerDay(quoteToDraft(fees.specialSalePerDay));
    setPackages(packagesToDraft(fees.specialSalePackages));
  }, [fees]);

  const drafts: Record<"upgrade" | "discount" | "quickSale", QuoteDraft> = {
    upgrade,
    discount,
    quickSale,
  };
  const setters = {
    upgrade: setUpgrade,
    discount: setDiscount,
    quickSale: setQuickSale,
  };

  const applyPerDayToPackages = () => {
    const perDayAmount = toAmount(specialPerDay.amount);
    const perDayList = toAmount(specialPerDay.listAmount) || perDayAmount;
    setPackages((prev) => {
      const next = { ...prev };
      for (const days of PACKAGE_DAYS) {
        next[days] = {
          amount: toDigits(perDayAmount * days),
          listAmount: toDigits(perDayList * days),
        };
      }
      return next;
    });
  };

  const handleSave = () => {
    const payload = {
      upgrade: draftToQuote(upgrade),
      discount: draftToQuote(discount),
      quickSale: draftToQuote(quickSale),
      specialSalePerDay: draftToQuote(specialPerDay),
      specialSalePackages: PACKAGE_DAYS.map((days) => ({
        days,
        ...draftToQuote(packages[days] ?? { amount: "", listAmount: "" }),
      })),
    };

    for (const quote of [
      payload.upgrade,
      payload.discount,
      payload.quickSale,
      payload.specialSalePerDay,
      ...payload.specialSalePackages,
    ]) {
      if (quote.listAmount != null && quote.listAmount < quote.amount) {
        toast.error("قیمت اصلی باید بزرگتر یا مساوی قیمت نهایی باشد");
        return;
      }
    }

    onSave(payload);
  };

  return (
    <div className="space-y-5 rounded-xl border p-4">
      <h3 className="font-semibold">{title}</h3>

      <div className="space-y-3">
        {FEE_ROWS.map(({ key, label }) => (
          <FeeQuoteEditor
            key={key}
            label={label}
            draft={drafts[key]}
            onChange={setters[key]}
            current={fees[key]}
          />
        ))}
      </div>

      <div className="space-y-3 rounded-lg border border-dashed border-rose-200/80 bg-rose-50/40 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-foreground">فروش ویژه</h4>
          <Button type="button" size="sm" variant="outline" onClick={applyPerDayToPackages}>
            محاسبه بسته‌ها از نرخ روزانه
          </Button>
        </div>

        <FeeQuoteEditor
          label="نرخ روزانه فروش ویژه"
          draft={specialPerDay}
          onChange={setSpecialPerDay}
          current={fees.specialSalePerDay}
        />

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">بسته‌های ۳ / ۵ / ۷ روزه</p>
          {PACKAGE_DAYS.map((days) => {
            const currentPkg =
              fees.specialSalePackages.find((item) => item.days === days) ??
              ({ days, amount: 0, listAmount: null, savings: 0 } satisfies PromotionPackageFee);
            return (
              <FeeQuoteEditor
                key={days}
                label={`بسته ${days.toLocaleString("fa-IR")} روزه`}
                draft={packages[days] ?? { amount: "", listAmount: "" }}
                onChange={(next) => setPackages((prev) => ({ ...prev, [days]: next }))}
                current={currentPkg}
              />
            );
          })}
        </div>
      </div>

      <Button type="button" size="sm" disabled={isPending} onClick={handleSave}>
        {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
        ذخیره {title}
      </Button>
    </div>
  );
};

const FeeQuoteEditor = ({
  label,
  draft,
  onChange,
  current,
}: {
  label: string;
  draft: QuoteDraft;
  onChange: (next: QuoteDraft) => void;
  current: PromotionFeeQuote;
}) => {
  const preview = useMemo(() => {
    const amount = toAmount(draft.amount);
    const listRaw = toAmount(draft.listAmount);
    const listAmount = listRaw > 0 ? listRaw : null;
    const hasDiscount = listAmount != null && listAmount > amount;
    const discountPercent = hasDiscount ? Math.round((1 - amount / listAmount) * 100) : null;
    return { amount, listAmount, hasDiscount, discountPercent };
  }, [draft.amount, draft.listAmount]);

  return (
    <div className="space-y-2 rounded-lg border bg-background p-3">
      <p className="text-xs font-semibold text-foreground">{label}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <AmountField
          label="قیمت اصلی (قبل تخفیف)"
          value={draft.listAmount}
          onChange={(listAmount) => onChange({ ...draft, listAmount })}
          placeholder="مثلاً 100000"
        />
        <AmountField
          label="قیمت نهایی (قابل پرداخت)"
          value={draft.amount}
          onChange={(amount) => onChange({ ...draft, amount })}
          placeholder="مثلاً 50000"
        />
      </div>

      <FeeDiscountPreview
        amount={preview.amount}
        listAmount={preview.listAmount}
        hasDiscount={preview.hasDiscount}
        discountPercent={preview.discountPercent}
      />

      <p className="text-[10px] text-muted-foreground">
        فعلی:{" "}
        {current.listAmount != null && current.listAmount > current.amount ? (
          <>
            <span className="line-through">{formatCurrency(current.listAmount)}</span>
            {" → "}
            <span className="font-semibold text-foreground">{formatCurrency(current.amount)}</span>
          </>
        ) : (
          formatCurrency(current.amount)
        )}
      </p>
    </div>
  );
};

const FeeDiscountPreview = ({
  amount,
  listAmount,
  hasDiscount,
  discountPercent,
}: {
  amount: number;
  listAmount: number | null;
  hasDiscount: boolean;
  discountPercent: number | null;
}) => {
  if (!hasDiscount || listAmount == null) {
    return (
      <p className="text-[11px] text-muted-foreground">
        مبلغ قابل پرداخت: <span className="font-semibold text-foreground">{formatCurrency(amount)}</span> تومان
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px]">
      <span className="rounded-md bg-rose-500 px-1.5 py-0.5 font-bold text-white">
        {discountPercent}% تخفیف
      </span>
      <span className="text-muted-foreground line-through tabular-nums">{formatCurrency(listAmount)}</span>
      <span className="font-bold text-rose-600 tabular-nums">{formatCurrency(amount)} تومان</span>
    </div>
  );
};

const AmountField = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
}) => (
  <div className="space-y-1">
    <Label className="text-[11px] text-muted-foreground">{label}</Label>
    <Input
      type="text"
      inputMode="numeric"
      dir="ltr"
      className="tabular-nums"
      placeholder={placeholder}
      value={formatGroupedDigits(value)}
      onChange={(event) => onChange(digitsOnly(event.target.value))}
      autoComplete="off"
    />
  </div>
);

const quoteToDraft = (quote: PromotionFeeQuote): QuoteDraft => ({
  amount: toDigits(quote.amount),
  listAmount: toDigits(quote.listAmount ?? quote.amount),
});

const packagesToDraft = (packages: PromotionPackageFee[]) => {
  const draft: Record<number, QuoteDraft> = {};
  for (const days of PACKAGE_DAYS) {
    const pkg = packages.find((item) => item.days === days);
    draft[days] = pkg
      ? quoteToDraft(pkg)
      : { amount: "", listAmount: "" };
  }
  return draft;
};

const draftToQuote = (draft: QuoteDraft) => {
  const amount = toAmount(draft.amount);
  const listAmountRaw = toAmount(draft.listAmount);
  const listAmount = listAmountRaw > 0 ? listAmountRaw : amount;
  return { amount, listAmount };
};
