"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import {
  BadgeCheck,
  Check,
  ExternalLink,
  FileText,
  Loader2,
  Shield,
  ShieldCheck,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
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
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
  toPersianDate,
} from "@/features/admin/utils/admin-format.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  SERVICE_TRUST_LEVEL_LABELS,
  SUPPLIER_TRUST_STATUS_LABELS,
  TRUST_LEVEL,
  type ServiceTrustVerification,
  type TrustDocument,
} from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type AdminServiceTrustListItem = {
  id: number;
  serviceProfileId: number;
  userId: number;
  targetLevel: number;
  targetLabel?: string | null;
  status: keyof typeof SUPPLIER_TRUST_STATUS_LABELS;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  serviceName?: string | null;
  trustLevel?: number | null;
  userPhone?: string | null;
  userName?: string | null;
  nationalId?: string | null;
};

const STATUS_OPTIONS = [
  { value: "", label: "همه وضعیت‌ها" },
  ...Object.entries(SUPPLIER_TRUST_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const RESOURCE = "service-trust-verifications";

/** Same order / labels as the provider complete wizard. */
const SERVICE_DETAIL_FIELDS: Array<{ key: string; label: string }> = [
  { key: "about", label: "معرفی خدمات" },
  { key: "equipmentNotes", label: "ناوگان / تجهیزات" },
  { key: "licensesNotes", label: "مجوزها" },
];

const InfoRow = ({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) => (
  <div className="flex items-start justify-between gap-3 border-b border-border/50 py-2 last:border-0">
    <span className="shrink-0 text-muted-foreground">{label}</span>
    <span className={cn("max-w-[65%] whitespace-pre-wrap text-right", mono && "font-mono text-[12px]")}>
      {value}
    </span>
  </div>
);

const SectionCard = ({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
}) => (
  <div className="rounded-xl border bg-card p-4">
    <div className="mb-3 flex items-start gap-2">
      {icon ? <div className="mt-0.5 text-muted-foreground">{icon}</div> : null}
      <div>
        <h3 className="font-semibold">{title}</h3>
        {description ? (
          <p className="mt-0.5 text-[12px] text-muted-foreground">{description}</p>
        ) : null}
      </div>
    </div>
    {children}
  </div>
);

const DocumentPreview = ({ doc }: { doc: TrustDocument }) => {
  const url = resolveStorageUrl(doc.url ?? doc.path);
  if (!url) return null;
  const isPdf =
    doc.mimeType === "application/pdf" ||
    doc.path.toLowerCase().endsWith(".pdf") ||
    (doc.originalName?.toLowerCase().endsWith(".pdf") ?? false);

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 overflow-hidden rounded-lg border bg-muted/30 p-2 transition hover:bg-muted/50"
    >
      {isPdf ? (
        <div className="flex size-14 shrink-0 items-center justify-center rounded bg-rose-50 text-rose-700">
          <FileText className="size-5" />
        </div>
      ) : (
        <Image
          src={url}
          alt={doc.originalName ?? "مدرک"}
          width={56}
          height={56}
          unoptimized
          className="size-14 shrink-0 rounded object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-medium">
          {doc.originalName || doc.kind || "مدرک"}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          مشاهده
          <ExternalLink className="size-3" />
        </p>
      </div>
    </a>
  );
};

export const AdminServiceTrustPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectReasonError, setRejectReasonError] = useState<string | null>(null);
  const [shahkarResult, setShahkarResult] = useState<{
    matched: boolean;
    nationalId?: string;
    mobile?: string;
    label: string;
    checkedAt: string;
  } | null>(null);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter]);

  const listQuery = useQuery({
    queryKey: ["admin", RESOURCE, pageIndex, debouncedSearch, statusFilter],
    queryFn: async () => {
      const response = await adminApi.list<AdminServiceTrustListItem>(RESOURCE, {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", RESOURCE, "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<ServiceTrustVerification>(RESOURCE, recordId!);
      return response.data;
    },
  });

  useEffect(() => {
    setRejectReason("");
    setRejectReasonError(null);
    setShahkarResult(null);
  }, [recordId]);

  const reviewMutation = useMutation({
    mutationFn: async (body: {
      status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
      rejectReason?: string;
    }) => adminApi.update<ServiceTrustVerification, typeof body>(RESOURCE, recordId!, body),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "APPROVED"
          ? "درخواست اعتبار تأیید شد"
          : variables.status === "CHANGES_REQUESTED"
            ? "درخواست اصلاح برای خدمات‌دهنده ارسال شد"
            : "درخواست رد شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
      close();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const shahkarMutation = useMutation({
    mutationFn: async () => {
      const response = await adminApi.post<
        {
          matched: boolean;
          nationalId: string;
          mobile: string;
          checkedAt: string;
          label: string;
        },
        Record<string, never>
      >(`${RESOURCE}/${recordId}/shahkar-check`, {});
      return response.data;
    },
    onSuccess: (data) => {
      setShahkarResult(data);
      if (data.matched) toast.success(data.label);
      else toast.error(data.label);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const setLevelMutation = useMutation({
    mutationFn: async (input: { serviceProfileId: number; trustLevel: number }) =>
      adminApi.patch<{ id: number; trustLevel: number }, { trustLevel: number }>(
        `${RESOURCE}/service/${input.serviceProfileId}/level`,
        { trustLevel: input.trustLevel },
      ),
    onSuccess: async (_data, variables) => {
      toast.success(
        `سطح اعتبار به «${SERVICE_TRUST_LEVEL_LABELS[variables.trustLevel] ?? variables.trustLevel}» تغییر کرد`,
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
      await detailQuery.refetch();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const submitReview = (status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED") => {
    if (status === "APPROVED") {
      reviewMutation.mutate({ status: "APPROVED" });
      return;
    }
    const note = rejectReason.trim();
    if (note.length < 3) {
      const message =
        status === "CHANGES_REQUESTED"
          ? "توضیح اصلاحات را برای خدمات‌دهنده بنویسید (حداقل ۳ کاراکتر)"
          : "دلیل رد درخواست را برای خدمات‌دهنده بنویسید (حداقل ۳ کاراکتر)";
      setRejectReasonError(message);
      toast.error(message);
      return;
    }
    setRejectReasonError(null);
    reviewMutation.mutate({ status, rejectReason: note });
  };

  const columns = useMemo<ColumnDef<AdminServiceTrustListItem>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      {
        id: "service",
        header: "خدمات‌دهنده",
        cell: ({ row }) =>
          row.original.serviceName || `پروفایل #${row.original.serviceProfileId}`,
      },
      {
        id: "user",
        header: "مالک",
        cell: ({ row }) => row.original.userName || `کاربر #${row.original.userId}`,
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminApprovalBadge status={row.original.status} />,
      },
      {
        id: "nationalId",
        header: "کد ملی",
        cell: ({ row }) =>
          row.original.nationalId ? (
            <span className="font-mono text-[12px]" dir="ltr">
              {row.original.nationalId}
            </span>
          ) : (
            "—"
          ),
      },
      { accessorKey: "userPhone", header: "تماس" },
      {
        accessorKey: "createdAt",
        header: "تاریخ",
        cell: ({ row }) =>
          row.original.createdAt ? toPersianDate(row.original.createdAt) : "—",
      },
    ],
    [],
  );

  const detail = detailQuery.data;
  const documents = Array.isArray(detail?.documents) ? detail.documents : [];
  const payload =
    detail?.payload && typeof detail.payload === "object"
      ? (detail.payload as Record<string, unknown>)
      : null;
  const specialtyProfile =
    payload?.specialtyProfile && typeof payload.specialtyProfile === "object"
      ? (payload.specialtyProfile as Record<string, unknown>)
      : null;
  const identity =
    payload?.identity && typeof payload.identity === "object"
      ? (payload.identity as Record<string, unknown>)
      : null;
  const currentLevel = detail?.currentTrustLevel ?? 1;
  const nationalId =
    detail?.nationalId ||
    (typeof identity?.nationalId === "string" ? identity.nationalId : null);
  const fatherName =
    typeof identity?.fatherName === "string" ? identity.fatherName.trim() : "";
  const referralCode =
    typeof identity?.referralCode === "string" ? identity.referralCode.trim() : "";

  const specialtyRows = SERVICE_DETAIL_FIELDS.map(({ key, label }) => {
    const value = specialtyProfile?.[key];
    if (value == null || value === "") return null;
    const display = Array.isArray(value) ? value.join("، ") : String(value).trim();
    if (!display) return null;
    return { key, label, display };
  }).filter(Boolean) as Array<{ key: string; label: string; display: string }>;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="اعتبارسنجی خدمات‌دهندگان"
        description="بررسی معرفی خدمات، هویت (کد ملی و نام پدر) و مدارک اختیاری برای نشان تأیید."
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
            placeholder: "جستجو در نام خدمات‌دهنده یا تماس",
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
            icon: Shield,
            title: "درخواستی یافت نشد",
            description: "درخواست اعتباری با این فیلتر نیست.",
          },
        }}
      />

      <AdminDetailSheet
        title="بررسی درخواست اعتبار خدمات"
        description={
          detail?.serviceName ??
          (detail ? `پروفایل #${detail.serviceProfileId}` : undefined)
        }
        isLoading={detailQuery.isLoading}
        className="sm:max-w-2xl"
      >
        {detail ? (
          <div className="space-y-3 text-sm">
            <SectionCard title="خلاصه درخواست" icon={<Wrench className="size-4" />}>
              <div className="flex items-center justify-between gap-3 py-2">
                <span className="text-muted-foreground">وضعیت</span>
                <AdminApprovalBadge status={detail.status} />
              </div>
              <InfoRow
                label="خدمات‌دهنده"
                value={detail.serviceName || `پروفایل #${detail.serviceProfileId}`}
              />
              <InfoRow label="مالک" value={detail.userName || `کاربر #${detail.userId}`} />
              <InfoRow label="تماس" value={detail.userPhone || "—"} mono />
              <InfoRow
                label="سطح فعلی"
                value={SERVICE_TRUST_LEVEL_LABELS[currentLevel] ?? `سطح ${currentLevel}`}
              />
              <InfoRow
                label="تاریخ ثبت"
                value={detail.createdAt ? toPersianDate(detail.createdAt) : "—"}
              />
              {detail.reviewedAt ? (
                <InfoRow label="تاریخ بررسی" value={toPersianDate(detail.reviewedAt)} />
              ) : null}
            </SectionCard>

            <SectionCard
              title="احراز هویت"
              description="کد ملی و نام پدر — مطابق فرم تکمیل پروفایل خدمات‌دهنده"
              icon={<UserRound className="size-4" />}
            >
              <InfoRow label="کد ملی" value={nationalId || "—"} mono />
              <InfoRow label="نام پدر" value={fatherName || "—"} />
              {referralCode ? (
                <InfoRow label="کد معرف" value={referralCode} mono />
              ) : null}
            </SectionCard>

            <SectionCard
              title="استعلام شاهکار"
              description="تطابق کد ملی با شماره موبایل حساب کاربری"
              icon={<ShieldCheck className="size-4" />}
            >
              <InfoRow label="کد ملی" value={nationalId || "—"} mono />
              <InfoRow label="موبایل" value={detail.userPhone || "—"} mono />
              <div className="pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="w-full"
                  disabled={
                    shahkarMutation.isPending || !nationalId || !detail.userPhone
                  }
                  onClick={() => shahkarMutation.mutate()}
                >
                  {shahkarMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  بررسی تطابق کد ملی و موبایل
                </Button>
              </div>
              {!nationalId || !detail.userPhone ? (
                <p className="text-[12px] text-amber-800">
                  برای استعلام، هم کد ملی و هم شماره موبایل لازم است.
                </p>
              ) : null}
              {shahkarResult ? (
                <div
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-[13px] leading-6",
                    shahkarResult.matched
                      ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                      : "border-rose-200 bg-rose-50 text-rose-950",
                  )}
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    {shahkarResult.matched ? (
                      <Check className="size-4" />
                    ) : (
                      <X className="size-4" />
                    )}
                    {shahkarResult.matched ? "مطابقت دارد" : "مطابقت ندارد"}
                  </p>
                  <p className="mt-1 text-[12px] opacity-90">{shahkarResult.label}</p>
                  {shahkarResult.nationalId && shahkarResult.mobile ? (
                    <p className="mt-1 font-mono text-[11px] opacity-80" dir="ltr">
                      {shahkarResult.nationalId} · {shahkarResult.mobile}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </SectionCard>

            <SectionCard
              title="اطلاعات خدمات"
              description="معرفی، ناوگان و مجوزها — همان فیلدهای فرم ارتقا"
              icon={<FileText className="size-4" />}
            >
              {specialtyRows.length > 0 ? (
                specialtyRows.map((row) => (
                  <InfoRow key={row.key} label={row.label} value={row.display} />
                ))
              ) : (
                <p className="text-[12px] text-muted-foreground">اطلاعات تخصصی ثبت نشده است.</p>
              )}
            </SectionCard>

            {detail.rejectReason &&
            (detail.status === "REJECTED" || detail.status === "CHANGES_REQUESTED") ? (
              <div
                className={cn(
                  "rounded-2xl border px-3.5 py-3 text-[13px] leading-6",
                  detail.status === "REJECTED"
                    ? "border-rose-200 bg-rose-50 text-rose-950"
                    : "border-orange-200 bg-orange-50 text-orange-950",
                )}
              >
                <p className="mb-1 text-[11px] font-bold">
                  {detail.status === "REJECTED"
                    ? "دلیل رد (نمایش به خدمات‌دهنده)"
                    : "توضیح اصلاحات (نمایش به خدمات‌دهنده)"}
                </p>
                <p className="whitespace-pre-wrap">{detail.rejectReason}</p>
              </div>
            ) : null}

            <SectionCard
              title={`مدارک (${documents.length.toLocaleString("fa-IR")})`}
              description="مدارک اختیاری بارگذاری‌شده برای بررسی ادمین"
              icon={<FileText className="size-4" />}
            >
              {documents.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {documents.map((doc) => (
                    <DocumentPreview key={doc.path} doc={doc} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 text-[13px] leading-6 text-sky-950">
                  <p className="font-medium">بدون مدرک</p>
                  <p className="mt-1 text-[12px] text-sky-900/80">
                    این درخواست فقط با معرفی خدمات و هویت ارسال شده است. هویت و اطلاعات
                    خدمات را بررسی کنید.
                  </p>
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="تنظیم سطح اعتبار"
              description="نشان تأیید = دسترسی به درخواست‌های عمومی. فقط دو سطح برای خدمات‌دهندگان."
              icon={<BadgeCheck className="size-4" />}
            >
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  {
                    level: TRUST_LEVEL.BASE,
                    label: "بدون نشان",
                    hint: "حذف نشان تأیید",
                    className: "border-border text-foreground hover:bg-muted",
                  },
                  {
                    level: TRUST_LEVEL.VERIFIED,
                    label: "نشان تأیید",
                    hint: "تأیید هویت / مدارک",
                    className: "border-emerald-300 text-emerald-900 hover:bg-emerald-50",
                  },
                ].map((action) => {
                  const isCurrent = currentLevel === action.level;
                  return (
                    <Button
                      key={action.level}
                      type="button"
                      variant="outline"
                      className={cn(
                        "h-auto justify-start gap-2 px-3 py-2.5 text-right",
                        action.className,
                        isCurrent && "ring-2 ring-offset-1 ring-primary/30",
                      )}
                      disabled={setLevelMutation.isPending || isCurrent}
                      onClick={() =>
                        setLevelMutation.mutate({
                          serviceProfileId: detail.serviceProfileId,
                          trustLevel: action.level,
                        })
                      }
                    >
                      {setLevelMutation.isPending ? (
                        <Loader2 className="size-4 shrink-0 animate-spin" />
                      ) : (
                        <BadgeCheck className="size-4 shrink-0" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold">{action.label}</span>
                        <span className="block text-[10px] opacity-80">
                          {isCurrent ? "سطح فعلی" : action.hint}
                        </span>
                      </span>
                    </Button>
                  );
                })}
              </div>
            </SectionCard>

            {detail.status === "PENDING" ? (
              <SectionCard
                title="اقدام بررسی"
                description="در صورت رد یا درخواست اصلاح، توضیح برای خدمات‌دهنده الزامی است."
                icon={<Check className="size-4" />}
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="service-trust-reject-reason"
                    className="text-[13px] font-semibold text-foreground"
                  >
                    دلیل رد / توضیح اصلاحات{" "}
                    <span className="text-destructive">*</span>
                  </label>
                  <Textarea
                    id="service-trust-reject-reason"
                    placeholder="مثلاً: معرفی خدمات خیلی کلی است — لطفاً نوع کار و تجهیزات را دقیق‌تر بنویسید."
                    value={rejectReason}
                    onChange={(e) => {
                      setRejectReason(e.target.value);
                      if (rejectReasonError) setRejectReasonError(null);
                    }}
                    rows={3}
                    className={cn(
                      rejectReasonError &&
                        "border-destructive focus-visible:ring-destructive/30",
                    )}
                  />
                  {rejectReasonError ? (
                    <p className="text-[12px] text-destructive">{rejectReasonError}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  <Button
                    className="w-full"
                    onClick={() => submitReview("APPROVED")}
                    disabled={reviewMutation.isPending}
                  >
                    {reviewMutation.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                    تأیید و اختصاص نشان
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={reviewMutation.isPending}
                    onClick={() => submitReview("CHANGES_REQUESTED")}
                  >
                    درخواست اصلاح
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    className="w-full"
                    disabled={reviewMutation.isPending}
                    onClick={() => submitReview("REJECTED")}
                  >
                    <X className="size-4" />
                    رد درخواست
                  </Button>
                </div>
              </SectionCard>
            ) : null}
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};
