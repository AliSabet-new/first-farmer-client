"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminProvisionServiceForm } from "@/features/admin/components/admin-provision-service-form.view";
import { AdminProvisionSupplierForm } from "@/features/admin/components/admin-provision-supplier-form.view";
import {
  ADMIN_MEMBERSHIP_KIND_LABELS,
  adminMembershipBasePath,
  isGoodsMembershipKind,
  type AdminMembershipKind,
} from "@/features/admin/utils/admin-membership-kind";

type AdminMembershipApplicationNewPageProps = {
  kind: AdminMembershipKind;
};

export const AdminMembershipApplicationNewPage = ({
  kind,
}: AdminMembershipApplicationNewPageProps) => {
  const router = useRouter();
  const basePath = adminMembershipBasePath(kind);

  return (
    <section className="mx-auto max-w-3xl space-y-4" dir="rtl">
      <div className="space-y-2">
        <Button
          type="button"
          variant="ghost"
          className="-ms-2 h-8 px-2 text-muted-foreground"
          onClick={() => router.push(basePath)}
        >
          <ArrowRight className="size-4" />
          بازگشت
        </Button>
        <AdminPageHeader
          title={`ثبت ${ADMIN_MEMBERSHIP_KIND_LABELS[kind]}`}
          description="ثبت عضویت با شماره تلفن مالک — همان جزئیات درخواست کاربر"
        />
      </div>

      {isGoodsMembershipKind(kind) ? (
        <AdminProvisionSupplierForm
          kind={kind}
          onSuccess={() => router.push(basePath)}
        />
      ) : (
        <AdminProvisionServiceForm onSuccess={() => router.push(basePath)} />
      )}
    </section>
  );
};
