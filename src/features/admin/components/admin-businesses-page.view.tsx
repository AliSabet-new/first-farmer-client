"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2, Loader2, PackagePlus, Power, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
} from "@/features/admin/utils/admin-format.utils";
import { adminMembershipNewPath } from "@/features/admin/utils/admin-membership-kind";
import {
  adminSupplierCatalogAddLabel,
  adminSupplierListingNewHref,
} from "@/features/businesses/api/listing-owner-path";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { cn } from "@/lib/utils";

type GoodsKind = "PRODUCT" | "INPUTS" | "EQUIPMENT";

type BusinessStack = {
  kind: GoodsKind;
  name: string;
  status: string;
};

type AdminBusinessRow = {
  id: number;
  slug: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | string;
  statusReason?: string | null;
  name: string;
  contactPhone?: string | null;
  trustLevel?: number | null;
  ownerPhone?: string | null;
  ownerName?: string | null;
  kinds?: string[];
  listingMode?: "INQUIRY" | "BUY_LINK" | null;
  stacks?: BusinessStack[];
  product?: { name: string; status: string } | null;
  inputs?: { name: string; status: string } | null;
  equipment?: { name: string; status: string } | null;
};

const STATUS_OPTIONS = [
  { value: "", label: "همه وضعیت‌ها" },
  { value: "ACTIVE", label: "فعال" },
  { value: "SUSPENDED", label: "غیرفعال (ادمین)" },
  { value: "INACTIVE", label: "غیرفعال" },
];

const KIND_LABELS: Record<GoodsKind, string> = {
  PRODUCT: "محصول",
  INPUTS: "نهاده",
  EQUIPMENT: "تجهیزات",
};

const resolveStacks = (detail: AdminBusinessRow): BusinessStack[] => {
  if (Array.isArray(detail.stacks) && detail.stacks.length > 0) {
    return detail.stacks;
  }
  const fallback: BusinessStack[] = [];
  if (detail.product) {
    fallback.push({
      kind: "PRODUCT",
      name: detail.product.name,
      status: detail.product.status,
    });
  }
  if (detail.inputs) {
    fallback.push({
      kind: "INPUTS",
      name: detail.inputs.name,
      status: detail.inputs.status,
    });
  }
  if (detail.equipment) {
    fallback.push({
      kind: "EQUIPMENT",
      name: detail.equipment.name,
      status: detail.equipment.status,
    });
  }
  return fallback;
};

export const AdminBusinessesPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, close, mode, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reasonDraft, setReasonDraft] = useState("");
  const [revokeKind, setRevokeKind] = useState<GoodsKind | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [deleteReason, setDeleteReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    setReasonDraft("");
    setRevokeKind(null);
    setRevokeReason("");
    setDeleteReason("");
    setConfirmDelete(false);
  }, [recordId]);

  const listQuery = useQuery({
    queryKey: ["admin", "businesses", pageIndex, debouncedSearch, statusFilter],
    queryFn: async () => {
      const response = await adminApi.list<AdminBusinessRow>("businesses", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "businesses", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminBusinessRow>("businesses", recordId!);
      return response.data;
    },
  });

  const suspendMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: "ACTIVE" | "SUSPENDED";
      reason?: string;
    }) =>
      adminApi.post<
        AdminBusinessRow,
        { status: "ACTIVE" | "SUSPENDED"; reason?: string }
      >(`businesses/${id}/suspend`, { status, reason }),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "ACTIVE" ? "پروفایل فعال شد" : "پروفایل غیرفعال شد",
      );
      setReasonDraft("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const revokeMutation = useMutation({
    mutationFn: async ({
      id,
      kind,
      reason,
    }: {
      id: number;
      kind: GoodsKind;
      reason: string;
    }) =>
      adminApi.post<AdminBusinessRow, { kind: GoodsKind; reason: string }>(
        `businesses/${id}/revoke-kind`,
        { kind, reason },
      ),
    onSuccess: async (_data, variables) => {
      toast.success(
        `تأیید ${KIND_LABELS[variables.kind]} لغو شد — می‌توانید نوع درست را دوباره ثبت کنید`,
      );
      setRevokeKind(null);
      setRevokeReason("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const listingModeMutation = useMutation({
    mutationFn: async ({
      id,
      listingMode,
    }: {
      id: number;
      listingMode: "INQUIRY" | "BUY_LINK";
    }) =>
      adminApi.patch<AdminBusinessRow, { listingMode: "INQUIRY" | "BUY_LINK" }>(
        `businesses/${id}/listing-mode`,
        { listingMode },
      ),
    onSuccess: async () => {
      toast.success("نحوه فروش ذخیره شد");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const softDeleteMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) =>
      adminApi.post<{ id: number; deleted: true }, { reason: string }>(
        `businesses/${id}/soft-delete`,
        { reason },
      ),
    onSuccess: async () => {
      toast.success("تأمین‌کننده حذف شد؛ متقاضی می‌تواند دوباره درخواست بدهد");
      setDeleteReason("");
      setConfirmDelete(false);
      close();
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<AdminBusinessRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "نام",
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-semibold">{row.original.name}</p>
            <p className="truncate text-xs text-muted-foreground" dir="ltr">
              {row.original.ownerPhone ?? row.original.contactPhone ?? "—"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "kinds",
        header: "فعالیت",
        cell: ({ row }) =>
          (row.original.kinds ?? [])
            .map((k) => KIND_LABELS[k as GoodsKind] ?? k)
            .join("، ") || "—",
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => (
          <BusinessStatusBadge status={row.original.status} size="md" />
        ),
      },
    ],
    [],
  );

  const detail = detailQuery.data;
  const isLive = detail?.status === "ACTIVE";
  const reasonReady = reasonDraft.trim().length >= 10;
  const revokeReasonReady = revokeReason.trim().length >= 10;
  const deleteReasonReady = deleteReason.trim().length >= 10;
  const stacks = detail ? resolveStacks(detail) : [];
  const busy =
    suspendMutation.isPending ||
    revokeMutation.isPending ||
    softDeleteMutation.isPending ||
    listingModeMutation.isPending;

  return (
    <div className="space-y-6" dir="rtl">
      <AdminPageHeader
        title="پروفایل تأمین‌کنندگان"
        description="فعال / غیرفعال، لغو تأیید یک نوع فعالیت، یا حذف کامل تأمین‌کننده برای ثبت‌نام مجدد"
      />

      <AdminSelectField
        label="فیلتر وضعیت"
        value={statusFilter || null}
        onChange={(value) => setStatusFilter(value ?? "")}
        options={STATUS_OPTIONS}
      />

      <DataTable
        data={listQuery.data?.data ?? []}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو نام، تلفن، اسلاگ…",
            mode: "server",
            value: search,
            onChange: setSearch,
          },
          pagination: {
            mode: "server",
            pageSize: PAGE_SIZE,
            pageIndex,
            pageCount: listQuery.data?.pagination?.totalPages ?? 0,
            totalItems: listQuery.data?.pagination?.total ?? 0,
            hasNextPage: listQuery.data?.pagination?.hasNextPage ?? false,
            hasPreviousPage: listQuery.data?.pagination?.hasPreviousPage ?? false,
            onPageChange: setPageIndex,
          },
          onRowClick: (row) => {
            if (typeof row.id === "number") openEdit(row.id);
          },
          emptyState: {
            icon: Building2,
            title: "پروفایلی نیست",
            description: "با این فیلتر تأمین‌کننده‌ای پیدا نشد.",
          },
        }}
      />

      <AdminDetailSheet
        title="مدیریت پروفایل تأمین‌کننده"
        description={detail?.name}
        isLoading={detailQuery.isLoading}
      >
        {detail ? (
          <div className="space-y-5 text-sm" dir="rtl">
            <section className="rounded-xl border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold">{detail.name}</p>
                <BusinessStatusBadge status={detail.status} size="md" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {detail.ownerName ? `${detail.ownerName} · ` : ""}
                <span dir="ltr">
                  {detail.ownerPhone ?? detail.contactPhone ?? "—"}
                </span>
              </p>
            </section>

            <section className="space-y-3 rounded-xl border p-4">
              <div>
                <p className="text-[13px] font-semibold">نحوه فروش</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  استعلام برای تأمین‌کننده عادی است. لینک خرید مخصوص فروشگاه
                  آنلاین است و هنگام ثبت کالا لینک می‌خواهد.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["INQUIRY", "استعلام"],
                    ["BUY_LINK", "لینک خرید"],
                  ] as const
                ).map(([value, label]) => {
                  const selected = (detail.listingMode ?? "INQUIRY") === value;
                  return (
                    <Button
                      key={value}
                      type="button"
                      variant={selected ? "default" : "outline"}
                      disabled={busy || selected}
                      onClick={() =>
                        listingModeMutation.mutate({
                          id: detail.id,
                          listingMode: value,
                        })
                      }
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
              <div>
                <p className="text-[13px] font-semibold">کاتالوگ این تأمین‌کننده</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  همان فرم مدیر کسب‌وکار: محصول برای تأمین‌کننده محصول، نهاده برای
                  نهاده، تجهیزات برای تجهیزات.
                </p>
              </div>
              {stacks.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">
                  هنوز نوع فعالیتی تأیید نشده؛ اول عضویت را تأیید کنید.
                </p>
              ) : (
                <div className="space-y-2">
                  {stacks.map((stack) => {
                    const canAdd = isLive && stack.status === "ACTIVE";
                    return (
                      <Button
                        key={stack.kind}
                        asChild={canAdd}
                        type="button"
                        className="h-10 w-full justify-center gap-1.5"
                        disabled={!canAdd}
                        variant={canAdd ? "default" : "outline"}
                      >
                        {canAdd ? (
                          <Link
                            href={adminSupplierListingNewHref(
                              detail.id,
                              stack.kind,
                            )}
                          >
                            <PackagePlus className="size-4" />
                            {adminSupplierCatalogAddLabel(stack.kind)}
                          </Link>
                        ) : (
                          <>
                            <PackagePlus className="size-4" />
                            {adminSupplierCatalogAddLabel(stack.kind)}
                            <span className="text-[11px] font-normal opacity-80">
                              (پروفایل باید فعال باشد)
                            </span>
                          </>
                        )}
                      </Button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3 rounded-xl border p-4">
              <div>
                <p className="text-[13px] font-semibold">انواع فعالیت تأییدشده</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  اگر نوع اشتباه تأیید شده (مثلاً نهاده به‌جای محصول)، همان نوع را لغو
                  کنید؛ سپس از صفحه عضویت مربوطه دوباره ثبت کنید.
                </p>
              </div>
              {stacks.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">
                  هیچ استک کالایی فعال نیست.
                </p>
              ) : (
                <div className="space-y-2">
                  {stacks.map((stack) => {
                    const isRevokingThis = revokeKind === stack.kind;
                    return (
                      <div
                        key={stack.kind}
                        className="rounded-lg border border-border/80 bg-muted/20 px-3 py-2.5"
                      >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold">
                              {KIND_LABELS[stack.kind]}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {stack.name} ·{" "}
                              {stack.status === "ACTIVE" ? "فعال" : "غیرفعال"}
                            </p>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant={isRevokingThis ? "secondary" : "outline"}
                            className="h-8 gap-1.5 text-[11px]"
                            disabled={busy}
                            onClick={() => {
                              setRevokeKind(isRevokingThis ? null : stack.kind);
                              setRevokeReason("");
                            }}
                          >
                            <Undo2 className="size-3.5" />
                            {isRevokingThis ? "انصراف" : "لغو تأیید این نوع"}
                          </Button>
                        </div>
                        {isRevokingThis ? (
                          <div className="mt-3 space-y-2 border-t border-border/60 pt-3">
                            <p className="text-[11px] leading-5 text-amber-900">
                              پروفایل {KIND_LABELS[stack.kind]} حذف می‌شود، آگهی‌های همان
                              نوع مخفی می‌شوند، و متقاضی می‌تواند دوباره برای نوع درست اقدام
                              کند.
                            </p>
                            <Textarea
                              value={revokeReason}
                              onChange={(e) => setRevokeReason(e.target.value)}
                              placeholder="دلیل لغو (الزامی) — مثلاً تأیید اشتباه نوع فعالیت…"
                              className="min-h-[80px] resize-none bg-white text-[13px]"
                              maxLength={2000}
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="destructive"
                                className="h-9 gap-1.5"
                                disabled={busy || !revokeReasonReady}
                                onClick={() =>
                                  revokeMutation.mutate({
                                    id: detail.id,
                                    kind: stack.kind,
                                    reason: revokeReason.trim(),
                                  })
                                }
                              >
                                {revokeMutation.isPending ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <Undo2 className="size-4" />
                                )}
                                تأیید لغو {KIND_LABELS[stack.kind]}
                              </Button>
                              <Button
                                asChild
                                type="button"
                                variant="outline"
                                className="h-9"
                              >
                                <Link href={adminMembershipNewPath(stack.kind)}>
                                  ثبت دوباره ({KIND_LABELS[stack.kind]})
                                </Link>
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {(["PRODUCT", "INPUTS", "EQUIPMENT"] as GoodsKind[])
                  .filter((kind) => !stacks.some((stack) => stack.kind === kind))
                  .map((kind) => (
                    <Button
                      key={kind}
                      asChild
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 text-[11px]"
                    >
                      <Link href={adminMembershipNewPath(kind)}>
                        افزودن {KIND_LABELS[kind]}
                      </Link>
                    </Button>
                  ))}
              </div>
            </section>

            <section
              className={cn(
                "rounded-xl border p-4",
                isLive
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-amber-200 bg-amber-50/60",
              )}
            >
              <p className="text-[13px] font-semibold text-slate-900">
                {isLive
                  ? "پروفایل در لیست و نقشه عمومی نمایش داده می‌شود."
                  : "پروفایل از لیست، نقشه و صفحه عمومی مخفی است. مدیریت مالک هم قفل می‌شود."}
              </p>
              {!isLive && detail.statusReason ? (
                <p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-[12px] leading-6 text-amber-950">
                  دلیل ثبت‌شده: {detail.statusReason}
                </p>
              ) : null}
              {isLive ? (
                <div className="mt-3 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    دلیل غیرفعال‌سازی کل پروفایل (الزامی)
                  </label>
                  <Textarea
                    value={reasonDraft}
                    onChange={(e) => setReasonDraft(e.target.value)}
                    placeholder="مثلاً تخلف، مدارک ناقص، درخواست کاربر…"
                    className="min-h-[88px] resize-none bg-white text-[13px]"
                    maxLength={2000}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    حداقل ۱۰ نویسه
                    {reasonDraft.trim().length > 0
                      ? ` — ${reasonDraft.trim().length.toLocaleString("fa-IR")}`
                      : ""}
                  </p>
                </div>
              ) : null}
              <Button
                type="button"
                className="mt-3 w-full"
                variant={isLive ? "destructive" : "default"}
                disabled={busy || (isLive && !reasonReady)}
                onClick={() =>
                  suspendMutation.mutate({
                    id: detail.id,
                    status: isLive ? "SUSPENDED" : "ACTIVE",
                    reason: isLive ? reasonDraft.trim() : undefined,
                  })
                }
              >
                {suspendMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Power className="size-4" />
                )}
                {isLive ? "غیرفعال کردن کل پروفایل" : "فعال کردن پروفایل"}
              </Button>
            </section>

            <section className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
              <p className="text-[13px] font-semibold text-rose-950">
                حذف تأمین‌کننده (حذف نرم)
              </p>
              <p className="mt-1 text-[11px] leading-5 text-rose-900/80">
                پروفایل و آگهی‌ها حذف نرم می‌شوند و درخواست‌های باز رد می‌شوند. مالک
                می‌تواند از اول دوباره درخواست عضویت بدهد. برای اشتباه یک نوع فعالیت، از
                «لغو تأیید» بالا استفاده کنید.
              </p>
              {!confirmDelete ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 w-full border-rose-300 text-rose-800 hover:bg-rose-100"
                  disabled={busy}
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="size-4" />
                  حذف تأمین‌کننده…
                </Button>
              ) : (
                <div className="mt-3 space-y-2">
                  <Textarea
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="دلیل حذف (الزامی) — برای مالک ارسال می‌شود…"
                    className="min-h-[88px] resize-none bg-white text-[13px]"
                    maxLength={2000}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    حداقل ۱۰ نویسه
                    {deleteReason.trim().length > 0
                      ? ` — ${deleteReason.trim().length.toLocaleString("fa-IR")}`
                      : ""}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      className="h-9 gap-1.5"
                      disabled={busy || !deleteReasonReady}
                      onClick={() =>
                        softDeleteMutation.mutate({
                          id: detail.id,
                          reason: deleteReason.trim(),
                        })
                      }
                    >
                      {softDeleteMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                      تأیید حذف تأمین‌کننده
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-9"
                      disabled={busy}
                      onClick={() => {
                        setConfirmDelete(false);
                        setDeleteReason("");
                      }}
                    >
                      انصراف
                    </Button>
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : null}
      </AdminDetailSheet>
    </div>
  );
};
