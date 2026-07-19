"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2, Check, ExternalLink, FileText, Loader2, X } from "lucide-react";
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
import type { SupplierApplication, SupplierDocument } from "@/features/businesses/types";
import {
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
  SUPPLIER_APPLICATION_STATUS_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

const STATUS_OPTIONS = [
  { value: "", label: "همه" },
  ...Object.entries(SUPPLIER_APPLICATION_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const CATEGORY_OPTIONS = [
  { value: "", label: "همه انواع" },
  ...Object.entries(SUPPLIER_APPLICATION_CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const EQUIPMENT_OPTIONS = [
  { value: "", label: "همه ماشین‌آلات" },
  { value: "DRONE", label: "پهپاد" },
  { value: "COMBINE", label: "کمباین" },
];

export const AdminSupplierApplicationsPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [equipmentFilter, setEquipmentFilter] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter, categoryFilter, equipmentFilter]);

  const listQuery = useQuery({
    queryKey: [
      "admin",
      "supplier-applications",
      pageIndex,
      debouncedSearch,
      statusFilter,
      categoryFilter,
      equipmentFilter,
    ],
    queryFn: async () => {
      const response = await adminApi.list<SupplierApplication>("supplier-applications", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        applicationCategory: categoryFilter || undefined,
        equipmentKind: equipmentFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "supplier-applications", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<SupplierApplication>("supplier-applications", recordId!);
      return response.data;
    },
  });

  useEffect(() => {
    setRejectReason("");
  }, [recordId]);

  const reviewMutation = useMutation({
    mutationFn: async (body: { status: "APPROVED" | "REJECTED"; rejectReason?: string }) => {
      return adminApi.update<SupplierApplication, typeof body>(
        "supplier-applications",
        recordId!,
        body,
      );
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "APPROVED"
          ? "درخواست تأیید و کسب‌وکار ایجاد شد"
          : "درخواست رد شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "supplier-applications"] });
      close();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<SupplierApplication>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      { accessorKey: "displayName", header: "متقاضی" },
      {
        accessorKey: "applicationCategory",
        header: "نوع درخواست",
        cell: ({ row }) =>
          SUPPLIER_APPLICATION_CATEGORY_LABELS[
            row.original.applicationCategory ?? "SUPPLIER"
          ],
      },
      {
        accessorKey: "equipmentCapabilities",
        header: "ماشین‌آلات",
        cell: ({ row }) => {
          const capabilities = row.original.equipmentCapabilities ?? [];
          return capabilities.length
            ? capabilities.map((item) => (item === "DRONE" ? "پهپاد" : "کمباین")).join("، ")
            : "—";
        },
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminApprovalBadge status={row.original.status} />,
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

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="درخواست‌های تأمین‌کننده"
        description="بررسی مدارک، تأیید و ساخت کسب‌وکار"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={statusFilter || null}
          onChange={(value) => setStatusFilter(value ?? "")}
          options={STATUS_OPTIONS}
        />
        <AdminSelectField
          label="نوع درخواست"
          value={categoryFilter || null}
          onChange={(value) => setCategoryFilter(value ?? "")}
          options={CATEGORY_OPTIONS}
        />
        <AdminSelectField
          label="ماشین‌آلات"
          value={equipmentFilter || null}
          onChange={(value) => setEquipmentFilter(value ?? "")}
          options={EQUIPMENT_OPTIONS}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در نام یا تماس",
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
            title: "درخواستی یافت نشد",
            description: "با این فیلتر درخواستی وجود ندارد.",
          },
        }}
      />

      <AdminDetailSheet
        title="جزئیات درخواست تأمین‌کننده"
        description={detail?.displayName}
        isLoading={detailQuery.isLoading}
      >
        {detail ? (
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">وضعیت</span>
              <AdminApprovalBadge status={detail.status} />
            </div>
            <InfoRow label="متقاضی" value={detail.displayName} />
            <InfoRow
              label="نوع درخواست"
              value={
                SUPPLIER_APPLICATION_CATEGORY_LABELS[detail.applicationCategory ?? "SUPPLIER"]
              }
            />
            <InfoRow label="تماس" value={detail.contactPhone} />
            {detail.contactEmail ? <InfoRow label="ایمیل" value={detail.contactEmail} /> : null}
            <InfoRow
              label="موقعیت"
              value={[detail.cityName, detail.provinceName].filter(Boolean).join("، ") || "—"}
            />
            {detail.addressLine ? <InfoRow label="آدرس" value={detail.addressLine} /> : null}
            {detail.description ? <p className="text-muted-foreground">{detail.description}</p> : null}
            {detail.capacityNotes ? <InfoRow label="ظرفیت" value={detail.capacityNotes} /> : null}
            {detail.coverageNotes ? <InfoRow label="پوشش" value={detail.coverageNotes} /> : null}
            {detail.serviceRadiusKm ? (
              <InfoRow label="شعاع پوشش" value={`${detail.serviceRadiusKm} کیلومتر`} />
            ) : null}
            {detail.yearsOfExperience != null ? (
              <InfoRow label="سابقه" value={`${detail.yearsOfExperience} سال`} />
            ) : null}
            {detail.operatingHours ? <InfoRow label="ساعات کاری" value={detail.operatingHours} /> : null}
            {detail.offeredServices?.length ? (
              <InfoRow label="خدمات" value={detail.offeredServices.join("، ")} />
            ) : null}
            {detail.equipmentCapabilities?.length ? (
              <InfoRow
                label="ماشین‌آلات"
                value={detail.equipmentCapabilities
                  .map((item) => (item === "DRONE" ? "پهپاد" : "کمباین"))
                  .join("، ")}
              />
            ) : null}
            {detail.licensesNotes ? <InfoRow label="مجوزها" value={detail.licensesNotes} /> : null}
            {detail.insuranceNotes ? <InfoRow label="بیمه" value={detail.insuranceNotes} /> : null}
            {detail.websiteUrl ? <InfoRow label="وب‌سایت" value={detail.websiteUrl} /> : null}
            {detail.instagramUrl ? <InfoRow label="اینستاگرام" value={detail.instagramUrl} /> : null}
            {detail.telegramUrl ? <InfoRow label="تلگرام" value={detail.telegramUrl} /> : null}
            {detail.interestTags?.length ? (
              <InfoRow label="حوزه‌ها" value={detail.interestTags.join("، ")} />
            ) : null}
            {detail.businessProfileId ? (
              <InfoRow label="کسب‌وکار" value={`#${detail.businessProfileId}`} />
            ) : null}

            {detail.documents?.length ? (
              <div>
                <p className="mb-2 font-medium">مدارک ({detail.documents.length})</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {detail.documents.map((doc) => (
                    <DocumentPreview key={doc.path} doc={doc} />
                  ))}
                </div>
              </div>
            ) : null}

            {detail.status === "PENDING" ? (
              <div className="space-y-3 border-t pt-4">
                <Textarea
                  placeholder="دلیل رد (در صورت رد)"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={2}
                />
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => reviewMutation.mutate({ status: "APPROVED" })}
                    disabled={reviewMutation.isPending}
                  >
                    {reviewMutation.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                    تأیید و ایجاد کسب‌وکار
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() =>
                      reviewMutation.mutate({
                        status: "REJECTED",
                        rejectReason: rejectReason || "مدارک ناقص",
                      })
                    }
                    disabled={reviewMutation.isPending}
                  >
                    <X className="size-4" />
                    رد
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};

const DocumentPreview = ({ doc }: { doc: SupplierDocument }) => {
  const url = resolveStorageUrl(doc.url || doc.path);
  const name = doc.originalName || doc.path.split("/").pop() || "مدرک";
  const isImage = Boolean(doc.mimeType?.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(name));

  return (
    <a
      href={url ?? undefined}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 p-2 transition hover:border-primary/30"
    >
      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background">
        {isImage && url ? (
          <Image src={url} alt="" fill unoptimized className="object-cover" />
        ) : (
          <FileText className="size-5 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">{name}</p>
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <ExternalLink className="size-3" />
          باز کردن
        </p>
      </div>
    </a>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-3">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-left font-medium">{value}</span>
  </div>
);
