"use client";

import { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUsers } from "@/features/admin/user/api/use-admin-users.api";
import { useAdjustBillingWallet, useBillingOverview } from "@/features/admin/billing/api/use-admin-billing.api";
import { personName, toman } from "@/features/admin/billing/billing-labels";
import { useDebounce } from "@/hooks/use-debounce";
import { ADMIN_SEARCH_DEBOUNCE_MS } from "@/features/admin/utils/admin-format.utils";
import { profileDisplayName } from "@/features/profile/profile.utils";

const Stat = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="rounded-lg border bg-card p-4">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-1 text-lg font-semibold">{value}</p>
    {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
  </div>
);

export const AdminBillingOverviewPage = () => {
  const { data, isLoading } = useBillingOverview();
  const adjust = useAdjustBillingWallet();
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState<"credit" | "debit">("credit");
  const [description, setDescription] = useState("");
  const debounced = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const users = useAdminUsers({ page: 0, limit: 6, search: debounced || undefined });

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="داشبورد مالی"
        description="حجم درگاه، دفتر کل، بدهی، هدیه دعوت و وجوه بلوکه — ۳۰ روز اخیر"
      />

      {isLoading || !data ? (
        <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="پرداخت موفق درگاه" value={toman(data.payments.paidAmount)} hint={`${data.payments.paidCount.toLocaleString("fa-IR")} تراکنش`} />
            <Stat label="نرخ موفقیت" value={`${data.payments.successRate.toLocaleString("fa-IR")}٪`} hint={`${data.payments.pendingCount.toLocaleString("fa-IR")} در انتظار`} />
            <Stat label="خرید از کیف پول" value={toman(data.ledger.purchases)} />
            <Stat label="واریز کیف پول" value={toman(data.ledger.deposits)} />
            <Stat label="موجودی نقد کاربران" value={toman(data.wallets.cash)} />
            <Stat label="بدهی کاربران" value={toman(data.wallets.debt)} hint={`${data.wallets.lockedCount.toLocaleString("fa-IR")} کیف پول قفل`} />
            <Stat label="هدیه دعوت (بدهی پلتفرم)" value={toman(data.wallets.bonusLiability)} hint={`صدور دوره: ${toman(data.ledger.bonuses)}`} />
            <Stat label="وجوه بلوکه فعال" value={toman(data.holds.activeAmount)} hint={`${data.holds.activeCount.toLocaleString("fa-IR")} مورد`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-medium">تکمیل‌های ناموفق</h2>
                <Link className="text-sm text-primary" href="/admin/billing/payments?fulfillment=FAILED">
                  همه پرداخت‌ها
                </Link>
              </div>
              {data.alerts.failedPayments.length === 0 ? (
                <p className="text-sm text-muted-foreground">مورد بازی نیست.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.alerts.failedPayments.map((row) => (
                    <li key={row.id} className="flex items-center justify-between gap-3 rounded-md bg-muted/40 px-3 py-2">
                      <div>
                        <p>{personName(row)}</p>
                        <p className="text-xs text-muted-foreground">{row.failureReason || row.publicId}</p>
                      </div>
                      <span>{toman(row.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <form
              className="space-y-3 rounded-lg border p-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!userId) return;
                adjust.mutate({
                  userId,
                  amount: Number(amount),
                  direction,
                  description: description.trim() || undefined,
                });
              }}
            >
              <h2 className="font-medium">تعدیل کیف پول</h2>
              <div className="space-y-1">
                <Label>جستجوی کاربر</Label>
                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="نام یا موبایل" />
              </div>
              {debounced ? (
                <div className="max-h-36 space-y-1 overflow-auto">
                  {(users.data?.data ?? []).map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className={`block w-full rounded-md px-2 py-1 text-right text-sm ${userId === user.id ? "bg-primary/10" : "hover:bg-muted"}`}
                      onClick={() => setUserId(user.id)}
                    >
                      {profileDisplayName(user)} — <span dir="ltr">{user.phone}</span>
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>مبلغ (تومان)</Label>
                  <Input value={amount} onChange={(event) => setAmount(event.target.value)} dir="ltr" inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label>جهت</Label>
                  <select
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                    value={direction}
                    onChange={(event) => setDirection(event.target.value === "debit" ? "debit" : "credit")}
                  >
                    <option value="credit">شارژ</option>
                    <option value="debit">برداشت</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>توضیح</Label>
                <Input value={description} onChange={(event) => setDescription(event.target.value)} />
              </div>
              <Button type="submit" disabled={!userId || !Number(amount) || adjust.isPending}>
                ثبت تعدیل
              </Button>
            </form>
          </div>
        </>
      )}
    </section>
  );
};
