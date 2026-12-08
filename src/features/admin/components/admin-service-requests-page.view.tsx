"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Check, ClipboardList, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import { MARKETPLACE_REQUEST_APPROVAL_LABELS, formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { formatMarketplaceDateTime } from "@/features/marketplace/marketplace-request.utils";
import { SERVICE_CATEGORY_CONFIG } from "@/features/service-providers/service-category.registry";
import {
  SERVICE_REQUEST_STATUS_LABELS,
  type ServiceJobRequest,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";

type AdminServiceRequestRow = ServiceJobRequest & {
  requesterPhone?: string | null;
  requesterName?: string | null;
  provinceName?: string | null;
  cityName?: string | null;
};

const RESOURCE = "service-providers/requests";

const APPROVAL_OPTIONS = [
  { value: "", label: "همه" },
  ...Object.entries(MARKETPLACE_REQUEST_APPROVAL_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const locationLabel = (row: AdminServiceRequestRow) =>
  [row.provinceName, row.cityName].filter(Boolean).join("، ") || row.jobAddress || null;

const categoryLabel = (category: string | null | undefined) => {
  if (!category) return "—";
  return SERVICE_CATEGORY_CONFIG[category as keyof typeof SERVICE_CATEGORY_CONFIG]?.labelFa ?? category;
};

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-2">
    <h3 className="text-xs font-semibold text-muted-foreground">{title}</h3>
    <div className="space-y-2 rounded-xl border bg-muted/20 p-3">{children}</div>
  </section>
);

const DetailLine = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-start justify-between gap-3 text-sm">
    <span className="shrink-0 text-muted-foreground">{label}</span>
    <span className="text-left font-medium">{children}</span>
  </div>
);

export const AdminServiceRequestsPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, recordId, close } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("PENDING");
  const [rejectNote, setRejectNote] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, approvalFilter]);

  useEffect(() => {
    setRejectNote("");
  }, [recordId]);

  const listQuery = useQuery({
    queryKey: ["admin", "service-requests", pageIndex, debouncedSearch, approvalFilter],
    queryFn: async () => {
      const response = await adminApi.list<AdminServiceRequestRow>(RESOURCE, {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        approvalStatus: approvalFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "service-requests", "detail", recordId],
    enabled: recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminServiceRequestRow>(RESOURCE, recordId!);
      return response.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (body: { approvalStatus: "APPROVED" | "REJECTED"; note?: string }) => {
      return adminApi.post<
        AdminServiceRequestRow,
        { action: "APPROVE" | "REJECT"; note?: string }
      >(`${RESOURCE}/${recordId}/review`, {
        action: body.approvalStatus === "APPROVED" ? "APPROVE" : "REJECT",
        note: body.note,
      });
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.approvalStatus === "APPROVED"
          ? "درخواست تأیید و برای خدمات‌دهندگان باز شد"
          : "درخواست رد شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "service-requests"] });
      close();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const detail = detailQuery.data;

  const columns = useMemo<ColumnDef<AdminServiceRequestRow>[]>(
    () => [
      {
        accessorKey: "title",
        header: "عنوان",
        cell: ({ row }) => (
          <div className="min-w-[180px]">
            <p className="font-medium">{row.original.title}</p>
            <p className="text-xs text-muted-foreground">
              {categoryLabel(row.original.category)}
              {row.original.targetServiceProfileId ? " · مستقیم" : " · عمومی"}
            </p>
          </div>
        ),
      },
      {
        id: "requester",
        header: "درخواست‌دهنده",
        cell: ({ row }) => (
          <div className="text-sm">
            <p>{row.original.requesterName || "—"}</p>
            <p className="text-xs text-muted-foreground" dir="ltr">
              {row.original.requesterPhone || ""}
            </p>
          </div>
        ),
      },
      {
        id: "location",
        header: "محل",
        cell: ({ row }) => locationLabel(row.original) ?? "—",
      },
      {
        id: "budget",
        header: "بودجه",
        cell: ({ row }) =>
          row.original.budgetAmount != null && Number(row.original.budgetAmount) > 0
            ? formatPrice(row.original.budgetAmount)
            : "—",
      },
      {
        accessorKey: "approvalStatus",
        header: "تأیید",
        cell: ({ row }) => <AdminApprovalBadge status={row.original.approvalStatus} />,
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) =>
          SERVICE_REQUEST_STATUS_LABELS[row.original.status as ServiceRequestStatus] ??
          row.original.status,
      },
      {
        accessorKey: "createdAt",
        header: "تاریخ",
        cell: ({ row }) => formatMarketplaceDateTime(row.original.createdAt) ?? "—",
      },
    ],
    [],
  );

  return (
    <section className="space-y-4" dir="rtl">
      <AdminPageHeader
        title="درخواست‌های خدمات"
        description="تأیید درخواست کشاورز قبل از نمایش به خدمات‌دهندگان"
      />

      <div className="max-w-sm">
        <AdminSelectField
          label="فیلتر تأیید"
          value={approvalFilter || null}
          onChange={(value) => setApprovalFilter(value ?? "")}
          options={APPROVAL_OPTIONS}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در عنوان",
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
            icon: ClipboardList,
            title: "درخواستی یافت نشد",
            description: "درخواست خدمتی با این فیلتر نیست.",
          },
        }}
      />

      <AdminDetailSheet
        title={detail?.title ?? "جزئیات درخواست خدمت"}
        description="بررسی و تأیید درخواست قبل از نمایش به خدمات‌دهندگان"
        isLoading={detailQuery.isLoading}
        footer={
          detail?.approvalStatus === "PENDING" && detail.status === "PENDING_ADMIN" ? (
            <div className="space-y-3" dir="rtl">
              <Textarea
                placeholder="در صورت رد، دلیل را بنویسید"
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                rows={3}
              />
              <div className="flex gap-2">
                <Button
                  className="flex-1 gap-1"
                  disabled={reviewMutation.isPending}
                  onClick={() => reviewMutation.mutate({ approvalStatus: "APPROVED" })}
                >
                  {reviewMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                  تأیید
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1 gap-1"
                  disabled={reviewMutation.isPending || !rejectNote.trim()}
                  onClick={() =>
                    reviewMutation.mutate({
                      approvalStatus: "REJECTED",
                      note: rejectNote.trim(),
                    })
                  }
                >
                  <X className="size-4" />
                  رد
                </Button>
              </div>
            </div>
          ) : undefined
        }
      >
        {!detail ? null : (
          <div className="space-y-5 text-sm" dir="rtl">
            <Section title="وضعیت">
              <DetailLine label="وضعیت تأیید">
                <AdminApprovalBadge status={detail.approvalStatus} />
              </DetailLine>
              <DetailLine label="وضعیت درخواست">
                {SERVICE_REQUEST_STATUS_LABELS[detail.status as ServiceRequestStatus] ??
                  detail.status}
              </DetailLine>
              <DetailLine label="نوع">
                {detail.targetServiceProfileId ? "مستقیم به خدمات‌دهنده" : "درخواست عمومی"}
              </DetailLine>
            </Section>

            <Section title="درخواست‌دهنده">
              <DetailLine label="نام">{detail.requesterName || "—"}</DetailLine>
              <DetailLine label="موبایل">
                <span dir="ltr">{detail.requesterPhone || "—"}</span>
              </DetailLine>
            </Section>

            <Section title="جزئیات خدمت">
              <DetailLine label="دسته">{categoryLabel(detail.category)}</DetailLine>
              <DetailLine label="محل">{locationLabel(detail) ?? "—"}</DetailLine>
              <DetailLine label="بودجه">
                {detail.budgetAmount != null && Number(detail.budgetAmount) > 0
                  ? formatPrice(detail.budgetAmount)
                  : "—"}
              </DetailLine>
              <DetailLine label="مساحت">
                {detail.areaHectare != null
                  ? `${Number(detail.areaHectare).toLocaleString("fa-IR")} هکتار`
                  : "—"}
              </DetailLine>
            </Section>

            {detail.description?.trim() ? (
              <Section title="توضیحات">
                <p className="whitespace-pre-wrap leading-7">{detail.description.trim()}</p>
              </Section>
            ) : null}

            {detail.cancelReason?.trim() ? (
              <Section title="دلیل رد / لغو">
                <p className="whitespace-pre-wrap leading-7 text-rose-700">
                  {detail.cancelReason.trim()}
                </p>
              </Section>
            ) : null}
          </div>
        )}
      </AdminDetailSheet>
    </section>
  );
};
