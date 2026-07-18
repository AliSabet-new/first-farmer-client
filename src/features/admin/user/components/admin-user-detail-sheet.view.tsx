"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  useAdjustAdminUserWallet,
  useAdminUser,
  useCreateAdminUser,
  useUpdateAdminUser,
  type AdminUserMutationInput,
} from "@/features/admin/user/api/use-admin-users.api";
import { AdminUserDetailInfo, AdminUserForm } from "@/features/admin/user/components/admin-user-form.view";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPriceField } from "@/features/admin/components/admin-form-fields.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { toPersianPriceHint } from "@/features/admin/utils/admin-format.utils";
import { profileDisplayName } from "@/features/profile/profile.utils";

export const AdminUserDetailSheet = () => {
  const { mode, recordId, isOpen, close } = useAdminUrlSheet();
  const isCreate = mode === "create";
  const { data: user, isLoading } = useAdminUser(!isCreate && isOpen ? (recordId ?? undefined) : undefined);
  const createMutation = useCreateAdminUser();
  const updateMutation = useUpdateAdminUser();
  const adjustWallet = useAdjustAdminUserWallet();
  const [walletAmount, setWalletAmount] = useState("");
  const walletAmountHint = toPersianPriceHint(walletAmount);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSave = (body: AdminUserMutationInput & { phone?: string }) => {
    if (isCreate) {
      if (!body.phone?.trim()) return;
      createMutation.mutate({ ...body, phone: body.phone.trim() }, { onSuccess: () => close() });
      return;
    }
    if (!user) return;
    updateMutation.mutate({ id: user.id, ...body }, { onSuccess: () => close() });
  };

  return (
    <AdminDetailSheet
      title={isCreate ? "افزودن کاربر" : user ? profileDisplayName(user) : "جزئیات کاربر"}
      description={isCreate ? "کاربر جدید با کیف پول خالی ایجاد می‌شود" : "مشاهده و ویرایش کاربر"}
      isLoading={!isCreate && isLoading}
    >
      {isCreate ? (
        <AdminUserForm user={null} isPending={isPending} submitLabel="ثبت کاربر" onSave={handleSave} />
      ) : null}

      {!isCreate && !isLoading && !user ? (
        <p className="py-12 text-center text-sm text-muted-foreground">کاربر یافت نشد.</p>
      ) : null}

      {!isCreate && user ? (
        <div className="space-y-6">
          <AdminUserDetailInfo user={user} />

          <div className="space-y-2 rounded-xl border p-4">
            <h3 className="text-sm font-medium">تنظیم کیف پول</h3>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
              <AdminPriceField
                label="مبلغ (تومان)"
                value={walletAmount}
                onChange={setWalletAmount}
                hint={walletAmountHint ? `مبلغ واقعی: ${walletAmountHint}` : null}
              />
              <Button
                type="button"
                className="self-end"
                disabled={adjustWallet.isPending || !walletAmount}
                onClick={() =>
                  adjustWallet.mutate({ id: user.id, amount: Number(walletAmount), direction: "credit" })
                }
              >
                شارژ
              </Button>
              <Button
                type="button"
                variant="outline"
                className="self-end"
                disabled={adjustWallet.isPending || !walletAmount}
                onClick={() =>
                  adjustWallet.mutate({ id: user.id, amount: Number(walletAmount), direction: "debit" })
                }
              >
                برداشت
              </Button>
            </div>
          </div>

          <AdminUserForm
            key={user.id}
            user={user}
            isPending={isPending}
            submitLabel="ذخیره تغییرات"
            onSave={handleSave}
          />
        </div>
      ) : null}
    </AdminDetailSheet>
  );
};
