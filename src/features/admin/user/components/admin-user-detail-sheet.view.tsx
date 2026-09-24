"use client";

import { useEffect, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  useAdjustAdminUserWallet,
  useAdminUser,
  useCreateAdminSupportOtp,
  useCreateAdminUser,
  useUpdateAdminUser,
  type AdminUserMutationInput,
} from "@/features/admin/user/api/use-admin-users.api";
import { AdminUserDetailInfo, AdminUserForm } from "@/features/admin/user/components/admin-user-form.view";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPriceField } from "@/features/admin/components/admin-form-fields.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { toPersianPriceHint } from "@/features/admin/utils/admin-format.utils";
import { saveAdminSupportLogin } from "@/features/admin/user/utils/admin-support-login.utils";
import { profileDisplayName } from "@/features/profile/profile.utils";

export const AdminUserDetailSheet = () => {
  const { mode, recordId, isOpen, close } = useAdminUrlSheet();
  const isCreate = mode === "create";
  const { data: user, isLoading } = useAdminUser(!isCreate && isOpen ? (recordId ?? undefined) : undefined);
  const createMutation = useCreateAdminUser();
  const updateMutation = useUpdateAdminUser();
  const adjustWallet = useAdjustAdminUserWallet();
  const supportOtp = useCreateAdminSupportOtp();
  const [walletAmount, setWalletAmount] = useState("");
  const walletAmountHint = toPersianPriceHint(walletAmount);
  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    setWalletAmount("");
  }, [recordId]);

  const handleSave = (body: AdminUserMutationInput & { phone?: string }) => {
    if (isCreate) {
      if (!body.phone?.trim()) return;
      createMutation.mutate({ ...body, phone: body.phone.trim() }, { onSuccess: () => close() });
      return;
    }
    if (!user) return;
    updateMutation.mutate({ id: user.id, ...body }, { onSuccess: () => close() });
  };

  const handleCreateSupportOtp = () => {
    if (!user) return;
    supportOtp.mutate(user.id, {
      onSuccess: (data) => {
        if (!data?.otpSession || !data?.otpCode) {
          toast.error("پاسخ سرور ناقص بود");
          return;
        }

        saveAdminSupportLogin({
          userId: data.userId,
          phone: data.phone,
          otpCode: data.otpCode,
          otpSession: data.otpSession,
          expiresAt:
            typeof data.expiresAt === "string"
              ? data.expiresAt
              : new Date(data.expiresAt).toISOString(),
        });

        void navigator.clipboard.writeText(data.otpCode).then(
          () => toast.success("کد در کلیپ‌بورد کپی شد — در حال انتقال…"),
          () =>
            toast.message("کد ساخته شد", {
              description: data.otpCode,
            }),
        );

        // Hard navigate so UrlSheet close / soft-nav cannot cancel the redirect.
        window.location.assign("/admin/support-login");
      },
    });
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

          <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div>
              <h3 className="text-sm font-semibold text-amber-950">ورود پشتیبانی (بدون پیامک)</h3>
             
            </div>
            <Button
              type="button"
              className="w-full bg-amber-900 text-amber-50 hover:bg-amber-950"
              disabled={supportOtp.isPending || user.isBanned || user.status !== "ACTIVE"}
              onClick={handleCreateSupportOtp}
            >
              {supportOtp.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              ساخت کد و رفتن به ورود پشتیبانی
            </Button>
            {user.isBanned || user.status !== "ACTIVE" ? (
              <p className="text-[11px] text-rose-700">
                برای کاربر مسدود یا غیرفعال نمی‌توان کد ورود ساخت.
              </p>
            ) : null}
          </div>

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
