"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Loader2, Power, Tractor, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPromotionGrantPanel } from "@/features/admin/components/admin-promotion-grant-panel.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminPromotionBadge } from "@/features/admin/components/admin-status-badges";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import { EQUIPMENT_KIND_LABELS, type EquipmentKind } from "@/features/equipment/types";
import { cn } from "@/lib/utils";

type AdminEquipmentRow = {
  id: number;
  businessId: number;
  title: string;
  equipmentKind: EquipmentKind;
  status: "ACTIVE" | "INACTIVE";
  isAvailable: boolean;
  priceRate?: string | number;
  createdAt?: string;
  businessName?: string | null;
  businessSlug?: string | null;
  promotionTier?: number;
  promotionBadgeLabel?: string | null;
};

export const AdminEquipmentPage = () => {
  const queryClient = useQueryClient();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch]);

  const [promoteRow, setPromoteRow] = useState<AdminEquipmentRow | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin", "equipment", pageIndex, debouncedSearch],
    queryFn: async () => {
      const response = await adminApi.list<AdminEquipmentRow>("equipment", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
      });
      return response.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: number;
      body: { status?: "ACTIVE" | "INACTIVE"; isAvailable?: boolean };
    }) => adminApi.update<AdminEquipmentRow, typeof body>("equipment", id, body),
    onSuccess: async () => {
      toast.success("ماشین به‌روزرسانی شد");
      await queryClient.invalidateQueries({ queryKey: ["admin", "equipment"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => adminApi.remove("equipment", id),
    onSuccess: async () => {
      toast.success("ماشین حذف شد");
      await queryClient.invalidateQueries({ queryKey: ["admin", "equipment"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const pending = updateMutation.isPending || deleteMutation.isPending;

  const columns = useMemo<ColumnDef<AdminEquipmentRow>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      { accessorKey: "title", header: "عنوان" },
      {
        accessorKey: "equipmentKind",
        header: "نوع",
        cell: ({ row }) => EQUIPMENT_KIND_LABELS[row.original.equipmentKind],
      },
      {
        accessorKey: "businessName",
        header: "کسب‌وکار",
        cell: ({ row }) => row.original.businessName || `Business #${row.original.businessId}`,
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
        id: "flags",
        header: "وضعیت",
        cell: ({ row }) => {
          const active = row.original.status !== "INACTIVE";
          const available = row.original.isAvailable !== false;
          return (
            <div className="flex gap-1.5">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                  active ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground",
                )}
              >
                {active ? "فعال" : "غیرفعال"}
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                  available ? "bg-sky-50 text-sky-700" : "bg-amber-50 text-amber-700",
                )}
              >
                {available ? "آماده" : "مشغول"}
              </span>
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const active = row.original.status !== "INACTIVE";
          const available = row.original.isAvailable !== false;
          return (
            <div className="flex flex-wrap gap-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() =>
                  updateMutation.mutate({
                    id: row.original.id,
                    body: { status: active ? "INACTIVE" : "ACTIVE" },
                  })
                }
              >
                {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Power className="size-3.5" />}
                {active ? "غیرفعال" : "فعال"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pending || !active}
                onClick={() =>
                  updateMutation.mutate({
                    id: row.original.id,
                    body: { isAvailable: !available },
                  })
                }
              >
                {available ? "مشغول" : "آماده"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => setPromoteRow(row.original)}
              >
                <TrendingUp className="size-3.5" />
                ارتقاء
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={pending}
                onClick={() => {
                  if (!window.confirm(`«${row.original.title}» حذف شود؟`)) return;
                  deleteMutation.mutate(row.original.id);
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          );
        },
      },
    ],
    [pending, updateMutation, deleteMutation],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="ماشین‌آلات (پهپاد و کمباین)"
        description="فهرست سراسری ماشین‌های ثبت‌شده در کسب‌وکارهای خدماتی"
      />

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در عنوان یا کسب‌وکار",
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
          emptyState: {
            icon: Tractor,
            title: "ماشینی یافت نشد",
            description: "هنوز ماشینی در سامانه ثبت نشده است.",
          },
        }}
      />

      <Dialog open={promoteRow != null} onOpenChange={(open) => !open && setPromoteRow(null)}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>ارتقاء ماشین</DialogTitle>
          </DialogHeader>
          {promoteRow ? (
            <AdminPromotionGrantPanel
              entity="EQUIPMENT_OFFERING"
              listingId={promoteRow.id}
              title={promoteRow.title}
              currentTier={promoteRow.promotionTier}
              currentBadge={promoteRow.promotionBadgeLabel}
              invalidateKeys={[["admin", "equipment"]]}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
};
