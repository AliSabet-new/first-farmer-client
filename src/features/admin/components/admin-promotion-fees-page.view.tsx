"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { formatCurrency } from "@/lib/format-currency";
import type { PromotionEntityFees, PromotionFeesData } from "@/features/profile/listings/manage/listing-manage.types";

type PromotionFeesResponse = {
  value: PromotionFeesData;
};

const ENTITY_SECTIONS: Array<{ key: keyof PromotionFeesData; title: string }> = [
  { key: "classified", title: "آگهی" },
  { key: "ownerProduct", title: "محصول" },
  { key: "business", title: "تأمین‌کننده / خدمات" },
  { key: "equipmentOffering", title: "پهپاد و کمباین" },
];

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
        description="مبالغ پرداخت کاربران — ادمین فعلاً بدون پرداخت ارتقاء می‌دهد"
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
        <div className="grid gap-4 lg:grid-cols-2">
          {ENTITY_SECTIONS.map(({ key, title }) => (
            <EntityFeesCard
              key={key}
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
  const [upgrade, setUpgrade] = useState(String(fees.upgrade.amount));
  const [discount, setDiscount] = useState(String(fees.discount.amount));
  const [quickSale, setQuickSale] = useState(String(fees.quickSale.amount));

  return (
    <div className="space-y-4 rounded-xl border p-4">
      <h3 className="font-semibold">{title}</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <FeeField label="ارتقاء" value={upgrade} onChange={setUpgrade} current={fees.upgrade.amount} />
        <FeeField label="تخفیف" value={discount} onChange={setDiscount} current={fees.discount.amount} />
        <FeeField label="فوری" value={quickSale} onChange={setQuickSale} current={fees.quickSale.amount} />
      </div>
      <Button
        type="button"
        size="sm"
        disabled={isPending}
        onClick={() =>
          onSave({
            upgrade: { amount: Number(upgrade) || 0 },
            discount: { amount: Number(discount) || 0 },
            quickSale: { amount: Number(quickSale) || 0 },
          })
        }
      >
        {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
        ذخیره {title}
      </Button>
    </div>
  );
};

const FeeField = ({
  label,
  value,
  onChange,
  current,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  current: number;
}) => (
  <div className="space-y-1">
    <Label className="text-xs">{label}</Label>
    <Input value={value} onChange={(e) => onChange(e.target.value)} inputMode="numeric" />
    <p className="text-[10px] text-muted-foreground">فعلی: {formatCurrency(current)}</p>
  </div>
);
