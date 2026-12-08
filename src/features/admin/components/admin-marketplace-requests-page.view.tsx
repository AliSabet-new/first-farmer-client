"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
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
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_PRICE_PREFERENCE_LABELS,
  MARKETPLACE_PROPOSAL_STATUS_LABELS,
  MARKETPLACE_REQUEST_APPROVAL_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  MARKETPLACE_VISIBILITY_LABELS,
  PRICE_UNIT_LABELS,
  formatPrice,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { formatCatalogSlugLabel } from "@/features/businesses/utils/catalog-slug-label.utils";
import { formatMarketplaceDateTime } from "@/features/marketplace/marketplace-request.utils";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type AdminMarketplaceRequestRow = MarketplaceRequest & {
  userName?: string | null;
  userPhone?: string | null;
  proposalsCount?: number;
  waveGoldOpensAt?: string | null;
  waveGreenOpensAt?: string | null;
  waveBaseOpensAt?: string | null;
  activityCategories?: string[] | null;
  promotionTier?: "NORMAL" | "QUICK" | "PINNED" | null;
};

type AdminMarketplaceRequestDetail = AdminMarketplaceRequestRow & {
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

const REQUEST_KIND_LABELS: Record<string, string> = {
  RFP: "مناقصه باز",
  PRICE_INQUIRY: "استعلام قیمت",
};

const PROMOTION_TIER_LABELS: Record<string, string> = {
  NORMAL: "عادی",
  QUICK: "فوری",
  PINNED: "سنجاق‌شده",
};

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

const locationLabel = (row: Pick<AdminMarketplaceRequestRow, "provinceName" | "cityName" | "locationLabel">) =>
  row.locationLabel ||
  [row.provinceName, row.cityName].filter(Boolean).join("، ") ||
  null;

const formatQty = (
  qty: string | number | null | undefined,
  unit: AdminMarketplaceRequestRow["unit"],
) => {
  if (qty == null || qty === "") return "—";
  const numeric = Number(qty);
  if (!Number.isFinite(numeric)) return "—";
  return `${numeric.toLocaleString("fa-IR")}${unit ? ` ${PRICE_UNIT_LABELS[unit] ?? unit}` : ""}`;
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
    queryKey: ["admin", "marketplace-requests", stack, "detail", recordId],
    enabled: recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminMarketplaceRequestDetail>(resource, recordId!);
      return response.data;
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
  const detailProposals = detail?.proposals ?? detail?.bids ?? [];
  const detailCategories = Array.isArray(detail?.activityCategories) ? detail.activityCategories : [];
  const referenceImageUrl = detail?.referenceImagePath
    ? resolveStorageUrl(detail.referenceImagePath)
    : null;

  const columns = useMemo<ColumnDef<AdminMarketplaceRequestRow>[]>(
    () => [
      {
        accessorKey: "title",
        header: "عنوان",
        cell: ({ row }) => (
          <div className="min-w-[180px]">
            <p className="font-medium">{row.original.title}</p>
            <p className="text-xs text-muted-foreground">
              {[
                row.original.productType,
                REQUEST_KIND_LABELS[row.original.requestKind ?? ""] ?? null,
                MARKETPLACE_VISIBILITY_LABELS[row.original.visibility] ?? null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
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
        id: "location",
        header: "محل",
        cell: ({ row }) => locationLabel(row.original) ?? "—",
      },
      {
        id: "qty",
        header: "مقدار",
        cell: ({ row }) => formatQty(row.original.quantity, row.original.unit),
      },
      {
        id: "budget",
        header: "قیمت / بودجه",
        cell: ({ row }) => {
          const preference =
            row.original.pricePreference != null
              ? MARKETPLACE_PRICE_PREFERENCE_LABELS[row.original.pricePreference]
              : null;
          const budget =
            row.original.budgetPrice != null && Number(row.original.budgetPrice) > 0
              ? formatPrice(row.original.budgetPrice)
              : null;
          if (!preference && !budget) return "—";
          return (
            <div className="text-sm">
              {budget ? <p className="font-medium">{budget}</p> : null}
              {preference ? <p className="text-xs text-muted-foreground">{preference}</p> : null}
            </div>
          );
        },
      },
      {
        id: "proposals",
        header: "پیشنهادها",
        cell: ({ row }) =>
          Number(row.original.proposalsCount ?? row.original.bidCount ?? 0).toLocaleString("fa-IR"),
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
        id: "deadline",
        header: "مهلت",
        cell: ({ row }) =>
          formatMarketplaceDateTime(row.original.deadlineAt ?? row.original.expiresAt) ?? "—",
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
      <AdminPageHeader title={copy.title} description={copy.description} />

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
                {MARKETPLACE_REQUEST_STATUS_LABELS[detail.status] ?? detail.status}
              </DetailLine>
              <DetailLine label="نمایش">
                {MARKETPLACE_VISIBILITY_LABELS[detail.visibility] ?? detail.visibility}
              </DetailLine>
              <DetailLine label="نوع درخواست">
                {REQUEST_KIND_LABELS[detail.requestKind ?? detail.kind ?? ""] ??
                  detail.requestKind ??
                  detail.kind ??
                  "—"}
              </DetailLine>
              <DetailLine label="سطح ارتقا">
                {PROMOTION_TIER_LABELS[detail.promotionTier ?? "NORMAL"] ??
                  detail.promotionTier ??
                  "عادی"}
              </DetailLine>
            </Section>

            <Section title="درخواست‌دهنده">
              <DetailLine label="نام">{detail.userName || "—"}</DetailLine>
              <DetailLine label="موبایل">
                <span dir="ltr">{detail.userPhone || "—"}</span>
              </DetailLine>
              <DetailLine label="شناسه کاربر">{detail.requesterUserId}</DetailLine>
            </Section>

            <Section title="محصول / مقدار">
              <DetailLine label="عنوان">{detail.title}</DetailLine>
              {detail.productType ? (
                <DetailLine label="نوع محصول">{detail.productType}</DetailLine>
              ) : null}
              <DetailLine label="مقدار">{formatQty(detail.quantity, detail.unit)}</DetailLine>
              <DetailLine label="باقی‌مانده">
                {formatQty(detail.remainingQuantity ?? detail.quantity, detail.unit)}
              </DetailLine>
              {detail.supplierProduct || detail.listingId ? (
                <DetailLine label="آگهی مرتبط">
                  {detail.supplierProduct?.title ?? `آگهی #${detail.listingId}`}
                </DetailLine>
              ) : null}
              {detail.targetBusiness ? (
                <DetailLine label="تأمین‌کننده هدف">{detail.targetBusiness.name}</DetailLine>
              ) : null}
            </Section>

            <Section title="شرایط تجاری">
              <DetailLine label="ترجیح قیمت">
                {detail.pricePreference
                  ? MARKETPLACE_PRICE_PREFERENCE_LABELS[detail.pricePreference]
                  : "—"}
              </DetailLine>
              <DetailLine label="بودجه">
                {detail.budgetPrice != null && Number(detail.budgetPrice) > 0
                  ? formatPrice(detail.budgetPrice)
                  : "—"}
              </DetailLine>
              <DetailLine label="تحویل">
                {detail.deliveryMode
                  ? MARKETPLACE_DELIVERY_MODE_LABELS[detail.deliveryMode]
                  : "—"}
              </DetailLine>
              <DetailLine label="محل">{locationLabel(detail) ?? "—"}</DetailLine>
            </Section>

            <Section title="زمان‌بندی">
              <DetailLine label="ثبت">
                {formatMarketplaceDateTime(detail.createdAt) ?? "—"}
              </DetailLine>
              <DetailLine label="مهلت">
                {formatMarketplaceDateTime(detail.deadlineAt) ?? "—"}
              </DetailLine>
              <DetailLine label="انقضا">
                {formatMarketplaceDateTime(detail.expiresAt) ?? "—"}
              </DetailLine>
              {detail.waveGoldOpensAt ? (
                <DetailLine label="موج طلایی">
                  {formatMarketplaceDateTime(detail.waveGoldOpensAt) ?? "—"}
                </DetailLine>
              ) : null}
              {detail.waveGreenOpensAt ? (
                <DetailLine label="موج سبز">
                  {formatMarketplaceDateTime(detail.waveGreenOpensAt) ?? "—"}
                </DetailLine>
              ) : null}
              {detail.waveBaseOpensAt ? (
                <DetailLine label="موج پایه">
                  {formatMarketplaceDateTime(detail.waveBaseOpensAt) ?? "—"}
                </DetailLine>
              ) : null}
            </Section>

            {detailCategories.length > 0 ? (
              <Section title="دسته‌های تطبیق">
                <p className="text-sm leading-6">
                  {detailCategories
                    .map((item) => formatCatalogSlugLabel(item) ?? item)
                    .join("، ")}
                </p>
              </Section>
            ) : null}

            {detail.description ? (
              <Section title="توضیحات">
                <p className="whitespace-pre-wrap leading-6">{detail.description}</p>
              </Section>
            ) : null}

            {referenceImageUrl ? (
              <Section title="تصویر مرجع">
                <div className="relative h-40 w-full overflow-hidden rounded-lg border">
                  <Image
                    src={referenceImageUrl}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              </Section>
            ) : null}

            <Section title={`پیشنهادها (${detailProposals.length.toLocaleString("fa-IR")})`}>
              {detailProposals.length === 0 ? (
                <p className="text-xs text-muted-foreground">هنوز پیشنهادی ثبت نشده.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {detailProposals.map((proposal) => (
                    <li key={proposal.id} className="py-3">
                      <div>
                        <p className="font-medium">
                          {proposal.business?.name ?? `کسب‌وکار #${proposal.businessId}`}
                        </p>
                        <p className="mt-1 font-bold text-primary">{formatPrice(proposal.price)}</p>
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
            </Section>
          </div>
        )}
      </AdminDetailSheet>
    </section>
  );
};

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="space-y-2 border-t border-border pt-4 first:border-t-0 first:pt-0">
    <h3 className="text-sm font-semibold">{title}</h3>
    <div className="grid gap-2">{children}</div>
  </div>
);

const DetailLine = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-start justify-between gap-3">
    <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
    <div className="text-left font-medium">{children}</div>
  </div>
);
