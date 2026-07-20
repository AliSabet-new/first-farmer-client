"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2, Loader2, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPromotionGrantPanel } from "@/features/admin/components/admin-promotion-grant-panel.view";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { AdminEntityBadge, AdminPromotionBadge } from "@/features/admin/components/admin-status-badges";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import {
  businessServiceCategoryLabel,
  resolveBusinessServiceCategory,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import type { BusinessProfile } from "@/features/businesses/types";
import { cn } from "@/lib/utils";

const CATEGORY_OPTIONS = [
  { value: "", label: "همه انواع خدمت" },
  ...Object.entries(SUPPLIER_APPLICATION_CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

export const AdminBusinessesPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, categoryFilter]);

  const listQuery = useQuery({
    queryKey: ["admin", "businesses", pageIndex, debouncedSearch, categoryFilter],
    queryFn: async () => {
      const response = await adminApi.list<BusinessProfile>("businesses", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        applicationCategory: categoryFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "businesses", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<BusinessProfile>("businesses", recordId!);
      return response.data;
    },
  });

  const updateEquipment = useMutation({
    mutationFn: async ({
      businessId,
      equipmentId,
      body,
    }: {
      businessId: number;
      equipmentId: number;
      body: { status?: "ACTIVE" | "INACTIVE"; isAvailable?: boolean };
    }) =>
      adminApi.update<BusinessProfile, typeof body>(
        `businesses/${businessId}/equipment`,
        equipmentId,
        body,
      ),
    onSuccess: async () => {
      toast.success("وضعیت ماشین به‌روزرسانی شد");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteEquipment = useMutation({
    mutationFn: async ({
      businessId,
      equipmentId,
    }: {
      businessId: number;
      equipmentId: number;
    }) => adminApi.remove(`businesses/${businessId}/equipment`, equipmentId),
    onSuccess: async () => {
      toast.success("ماشین حذف شد");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<BusinessProfile>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      { accessorKey: "name", header: "نام" },
      {
        id: "serviceCategory",
        header: "نوع خدمت",
        cell: ({ row }) => businessServiceCategoryLabel(row.original),
      },
      {
        accessorKey: "promotionTier",
        header: "ارتقاء",
        cell: ({ row }) => (
          <AdminPromotionBadge
            tier={row.original.promotionTier}
            label={row.original.promotionBadgeLabel}
          />
        ),
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={row.original.status} />,
      },
      { accessorKey: "contactPhone", header: "تماس" },
      {
        accessorKey: "createdAt",
        header: "تاریخ",
        cell: ({ row }) =>
          row.original.createdAt
            ? new Date(row.original.createdAt).toLocaleDateString("fa-IR")
            : "—",
      },
    ],
    [],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const detail = detailQuery.data;
  const detailCategory = detail ? resolveBusinessServiceCategory(detail) : null;
  const showEquipmentSection =
    detailCategory === "DRONE" ||
    detailCategory === "COMBINE" ||
    (detail?.equipmentOfferings?.length ?? 0) > 0;
  const equipmentPending = updateEquipment.isPending || deleteEquipment.isPending;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="کسب‌وکارهای خدماتی"
        description="تأمین‌کننده محصول، پهپاد و کمباین در یک فهرست مشترک"
      />

      <div className="max-w-sm">
        <AdminSelectField
          label="نوع خدمت"
          value={categoryFilter || null}
          onChange={(value) => setCategoryFilter(value ?? "")}
          options={CATEGORY_OPTIONS}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در نام یا اسلاگ",
            mode: "server",
            value: search,
            onChange: setSearch,
          },
          pagination: {
            mode: "server",
            pageSize: PAGE_SIZE,
            pageIndex,
            pageCount: pagination?.totalPages ?? 0,
            totalItems: pagination?.total ?? 0,
            hasNextPage: pagination?.hasNextPage ?? false,
            hasPreviousPage: pagination?.hasPreviousPage ?? false,
            onPageChange: setPageIndex,
          },
          onRowClick: (row) => {
            if (typeof row.id === "number") openEdit(row.id);
          },
          emptyState: {
            icon: Building2,
            title: "کسب‌وکاری یافت نشد",
            description: "هنوز پروفایل کسب‌وکاری ثبت نشده است.",
          },
        }}
      />

      <AdminDetailSheet
        title="مدیریت کسب‌وکار"
        description={detail?.name}
        isLoading={detailQuery.isLoading}
      >
        {detail ? (
          <div className="space-y-6 text-sm" dir="rtl">
            <section className="rounded-xl border p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold">{detail.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {businessServiceCategoryLabel(detail)}
                    {detail.contactPhone ? ` · ${detail.contactPhone}` : ""}
                  </p>
                </div>
                <AdminEntityBadge status={detail.status} />
              </div>
            </section>

            <AdminPromotionGrantPanel
              entity="BUSINESS"
              listingId={detail.id}
              title="ارتقاء پروفایل تأمین‌کننده"
              currentTier={detail.promotionTier}
              currentBadge={detail.promotionBadgeLabel}
              invalidateKeys={[["admin", "businesses"], ["admin", "businesses", "detail", String(detail.id)]]}
            />

            {showEquipmentSection ? (
              <section className="space-y-3">
                <div>
                  <h3 className="font-bold">ماشین‌های این کسب‌وکار</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    بخشی از همین پروفایل خدماتی — فعال‌سازی، آماده‌به‌کار و حذف
                  </p>
                </div>

                {(detail.equipmentOfferings?.length ?? 0) === 0 ? (
                  <div className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">
                    ماشینی برای این کسب‌وکار ثبت نشده است.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(detail.equipmentOfferings ?? []).map((equipment) => {
                      const active = equipment.status !== "INACTIVE";
                      const available = equipment.isAvailable !== false;
                      return (
                        <article key={equipment.id} className="rounded-xl border p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{equipment.title}</p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {equipment.equipmentKind === "DRONE" ? "پهپاد" : "کمباین"}
                                {equipment.cityName ? ` · ${equipment.cityName}` : ""}
                              </p>
                            </div>
                            <div className="flex gap-1.5">
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                  active
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-muted text-muted-foreground",
                                )}
                              >
                                {active ? "فعال" : "غیرفعال"}
                              </span>
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                  available
                                    ? "bg-sky-50 text-sky-700"
                                    : "bg-amber-50 text-amber-700",
                                )}
                              >
                                {available ? "آماده کار" : "مشغول"}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-3 gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={equipmentPending}
                              onClick={() =>
                                updateEquipment.mutate({
                                  businessId: detail.id,
                                  equipmentId: equipment.id,
                                  body: { status: active ? "INACTIVE" : "ACTIVE" },
                                })
                              }
                            >
                              {equipmentPending ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Power className="size-3.5" />
                              )}
                              {active ? "غیرفعال" : "فعال"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={equipmentPending || !active}
                              onClick={() =>
                                updateEquipment.mutate({
                                  businessId: detail.id,
                                  equipmentId: equipment.id,
                                  body: { isAvailable: !available },
                                })
                              }
                            >
                              {available ? "مشغول" : "آماده"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={equipmentPending}
                              onClick={() => {
                                if (!window.confirm(`«${equipment.title}» حذف شود؟`)) return;
                                deleteEquipment.mutate({
                                  businessId: detail.id,
                                  equipmentId: equipment.id,
                                });
                              }}
                            >
                              <Trash2 className="size-3.5" />
                              حذف
                            </Button>
                          </div>

                          <AdminPromotionGrantPanel
                            entity="EQUIPMENT_OFFERING"
                            listingId={equipment.id}
                            title={`ارتقاء «${equipment.title}»`}
                            compact
                            currentTier={equipment.promotionTier}
                            currentBadge={equipment.promotionBadgeLabel}
                            invalidateKeys={[
                              ["admin", "businesses"],
                              ["admin", "businesses", "detail", String(detail.id)],
                              ["admin", "equipment"],
                            ]}
                          />
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            ) : (
              <section className="rounded-xl border border-dashed p-5 text-center text-muted-foreground">
                این کسب‌وکار از نوع تأمین‌کننده محصول است و ماشین پهپاد/کمباین ندارد.
              </section>
            )}
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};
