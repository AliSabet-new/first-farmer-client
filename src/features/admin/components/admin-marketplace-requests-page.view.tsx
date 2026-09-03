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
import type { MarketplaceProposal, MarketplaceRequest } from "@/features/businesses/types";
import {
  MARKETPLACE_PROPOSAL_STATUS_LABELS,
  MARKETPLACE_REQUEST_APPROVAL_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  MARKETPLACE_VISIBILITY_LABELS,
  PRICE_UNIT_LABELS,
  formatPrice,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { formatMarketplaceDateTime } from "@/features/marketplace/marketplace-request.utils";
import type { BusinessKind } from "@/features/businesses/business-kind";

type AdminMarketplaceRequestRow = MarketplaceRequest & {
  userName?: string | null;
  userPhone?: string | null;
};

type AdminMarketplaceRequestDetail = MarketplaceRequest & {
  userName?: string | null;
  userPhone?: string | null;
  proposals?: Array<
    MarketplaceProposal & {
      business?: { id: number; name: string; slug?: string };
    }
  >;
};

const APPROVAL_OPTIONS = [
  { value: "", label: "همه" },
  ...Object.entries(MARKETPLACE_REQUEST_APPROVAL_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const STACK_COPY: Record<BusinessKind, { title: string; description: string; empty: string; resource: string }> = {
  PRODUCT: {
    title: "پیش‌درخواست‌های محصول",
    description: "تأیید پیش‌درخواست کشاورز قبل از نمایش به تأمین‌کنندگان محصول",
    empty: "پیش‌درخواست محصولی با این فیلتر نیست.",
    resource: "product-supply/requests",
  },
  INPUTS: {
    title: "پیش‌درخواست‌های نهاده",
    description: "تأیید پیش‌درخواست کشاورز قبل از نمایش به تأمین‌کنندگان نهاده",
    empty: "پیش‌درخواست نهاده‌ای با این فیلتر نیست.",
    resource: "inputs-supply/requests",
  },
  EQUIPMENT: {
    title: "پیش‌درخواست‌های تجهیزات",
    description: "تأیید پیش‌درخواست کشاورز قبل از نمایش به تأمین‌کنندگان تجهیزات",
    empty: "پیش‌درخواست تجهیزاتی با این فیلتر نیست.",
    resource: "equipment-supply/requests",
  },
};

export const AdminMarketplaceRequestsPage = ({ stack = "PRODUCT" }: { stack?: BusinessKind }) => {
  const copy = STACK_COPY[stack];
  const resource = copy.resource;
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
    queryKey: ["admin", "marketplace-requests", stack, pageIndex, debouncedSearch, approvalFilter],
    queryFn: async () => {
      const response = await adminApi.list<AdminMarketplaceRequestRow>(resource, {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        approvalStatus: approvalFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "marketplace-requests", stack, "detail", recordId, listQuery.data],
    enabled: recordId != null,
    queryFn: async () => {
      const rows = listQuery.data?.data ?? [];
      return rows.find((row) => row.id === recordId) ?? null;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (body: { approvalStatus: "APPROVED" | "REJECTED"; note?: string }) => {
      return adminApi.post<AdminMarketplaceRequestDetail, { action: "APPROVE" | "REJECT"; reason?: string }>(
        `${resource}/${recordId}/review`,
        {
          action: body.approvalStatus === "APPROVED" ? "APPROVE" : "REJECT",
          reason: body.note,
        },
      );
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.approvalStatus === "APPROVED"
          ? "درخواست تأیید و برای تأمین‌کنندگان باز شد"
          : "درخواست رد شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "marketplace-requests"] });
      close();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const detail = detailQuery.data;

  const columns = useMemo<ColumnDef<AdminMarketplaceRequestRow>[]>(
    () => [
      {
        accessorKey: "title",
        header: "عنوان",
        cell: ({ row }) => (
          <div className="min-w-[180px]">
            <p className="font-medium">{row.original.title}</p>
            {row.original.productType ? (
              <p className="text-xs text-muted-foreground">{row.original.productType}</p>
            ) : null}
          </div>
        ),
      },
      {
        id: "requester",
        header: "درخواست‌دهنده",
        cell: ({ row }) => (
          <div className="text-sm">
            <p>{row.original.userName || "—"}</p>
            <p className="text-xs text-muted-foreground" dir="ltr">
              {row.original.userPhone || ""}
            </p>
          </div>
        ),
      },
      {
        id: "qty",
        header: "مقدار",
        cell: ({ row }) => {
          const qty = row.original.quantity;
          if (qty == null) return "—";
          return `${Number(qty).toLocaleString("fa-IR")} ${
            row.original.unit ? PRICE_UNIT_LABELS[row.original.unit] : ""
          }`;
        },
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
          MARKETPLACE_REQUEST_STATUS_LABELS[row.original.status] ?? row.original.status,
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
        title={copy.title}
        description={copy.description}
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
            placeholder: "جستجو در عنوان، نوع محصول یا موبایل",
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
            description: copy.empty,
          },
        }}
      />

      <AdminDetailSheet
        title={detail?.title ?? "جزئیات پیش‌درخواست"}
        description="بررسی و تأیید پیش‌درخواست خرید"
        isLoading={detailQuery.isLoading}
        footer={
          detail?.approvalStatus === "PENDING" ? (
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
            <div className="grid gap-2">
              <DetailLine label="وضعیت تأیید">
                <AdminApprovalBadge status={detail.approvalStatus} />
              </DetailLine>
              <DetailLine label="وضعیت درخواست">
                {MARKETPLACE_REQUEST_STATUS_LABELS[detail.status]}
              </DetailLine>
              <DetailLine label="نوع">
                {MARKETPLACE_VISIBILITY_LABELS[detail.visibility]}
              </DetailLine>
              <DetailLine label="درخواست‌دهنده">
                {[detail.userName, detail.userPhone].filter(Boolean).join(" · ") || "—"}
              </DetailLine>
              {detail.productType ? (
                <DetailLine label="نوع محصول">{detail.productType}</DetailLine>
              ) : null}
              {detail.quantity != null ? (
                <DetailLine label="مقدار">
                  {Number(detail.quantity).toLocaleString("fa-IR")}{" "}
                  {detail.unit ? PRICE_UNIT_LABELS[detail.unit] : ""}
                </DetailLine>
              ) : null}
              <DetailLine label="باقی‌مانده">
                {Number(detail.remainingQuantity ?? detail.quantity ?? 0).toLocaleString("fa-IR")}
                {detail.unit ? ` ${PRICE_UNIT_LABELS[detail.unit]}` : ""}
              </DetailLine>
              {(detail.provinceName || detail.cityName) && (
                <DetailLine label="محل">
                  {[detail.provinceName, detail.cityName].filter(Boolean).join("، ")}
                </DetailLine>
              )}
              {detail.description ? (
                <div>
                  <p className="text-xs text-muted-foreground">توضیحات</p>
                  <p className="mt-1 whitespace-pre-wrap leading-6">{detail.description}</p>
                </div>
              ) : null}
            </div>

            <div className="border-t border-border pt-4">
              <h3 className="mb-3 text-sm font-semibold">
                پیشنهادها ({(detail.proposals ?? []).length.toLocaleString("fa-IR")})
              </h3>
              {(detail.proposals ?? []).length === 0 ? (
                <p className="text-xs text-muted-foreground">هنوز پیشنهادی ثبت نشده.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {(detail.proposals ?? []).map((proposal) => (
                    <li key={proposal.id} className="py-3">
                      <div>
                        <p className="font-medium">
                          {proposal.business?.name ?? `کسب‌وکار #${proposal.businessId}`}
                        </p>
                        <p className="mt-1 font-bold text-primary">
                          {formatPrice(proposal.price)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {[
                            proposal.availableQty
                              ? `مقدار ${Number(proposal.availableQty).toLocaleString("fa-IR")}`
                              : null,
                            MARKETPLACE_PROPOSAL_STATUS_LABELS[proposal.status],
                            formatMarketplaceDateTime(proposal.createdAt),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </AdminDetailSheet>
    </section>
  );
};

const DetailLine = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-start justify-between gap-3">
    <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
    <div className="text-left font-medium">{children}</div>
  </div>
);
