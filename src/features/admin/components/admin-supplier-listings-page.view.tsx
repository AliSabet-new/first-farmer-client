"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Image } from "@/components/app-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminApprovalBadge, AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { BUSINESS_KIND_SHORT_LABELS } from "@/features/businesses/business-kind";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

type SupplierListingRow = {
  id: number;
  title: string;
  businessId: number;
  status?: string;
  approvalStatus?: ApprovalStatus | string;
  approvalRejectReason?: string | null;
  createdAt?: string;
  coverImage?: string | null;
  media?: Array<{ filePath?: string | null; mediaKind?: string | null }>;
};

const KINDS: BusinessKind[] = ["PRODUCT", "INPUTS", "EQUIPMENT"];

const RESOURCE: Record<BusinessKind, string> = {
  PRODUCT: "product-supply/listings",
  INPUTS: "inputs-supply/listings",
  EQUIPMENT: "equipment-supply/listings",
};

const FILTERS: Array<{ value: "" | ApprovalStatus; label: string }> = [
  { value: "PENDING", label: "در انتظار" },
  { value: "APPROVED", label: "تأیید شده" },
  { value: "REJECTED", label: "رد شده" },
  { value: "", label: "همه" },
];

export const AdminSupplierListingsPage = () => {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<BusinessKind>("PRODUCT");
  const [approval, setApproval] = useState<"" | ApprovalStatus>("PENDING");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rejectTarget, setRejectTarget] = useState<SupplierListingRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const resource = RESOURCE[kind];

  const listQuery = useQuery({
    queryKey: ["admin", "supplier-listings", kind, approval, search, page],
    queryFn: async () => {
      const response = await adminApi.list<SupplierListingRow>(resource, {
        page,
        limit: 20,
        search: search.trim() || undefined,
        approvalStatus: approval || undefined,
      });
      return response.data;
    },
  });

  const review = useMutation({
    mutationFn: async (input: {
      id: number;
      approvalStatus: ApprovalStatus;
      approvalRejectReason?: string;
    }) => {
      return adminApi.patch(`${resource}/${input.id}/review`, {
        approvalStatus: input.approvalStatus,
        approvalRejectReason: input.approvalRejectReason,
      });
    },
    onSuccess: (_data, input) => {
      toast.success(input.approvalStatus === "APPROVED" ? "آگهی تأیید و منتشر شد" : "آگهی رد شد");
      setRejectTarget(null);
      setRejectReason("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "supplier-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-count"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی وضعیت ناموفق بود");
    },
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const busyId = review.isPending ? review.variables?.id : undefined;

  return (
    <section className="space-y-5" dir="rtl">
      <AdminPageHeader
        title="تأیید کاتالوگ تأمین‌کننده"
        description="آگهی‌های محصول، نهاده و تجهیزات تا قبل از تأیید در پروفایل تأمین‌کننده نمایش داده نمی‌شوند."
        action={
          <Button asChild className="gap-1.5 rounded-xl">
            <Link href="/admin/supplier-listings/new">
              <Plus className="size-4" />
              ثبت آگهی
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {KINDS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setKind(item);
              setPage(0);
            }}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              kind === item
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-border bg-background text-muted-foreground hover:bg-muted",
            )}
          >
            {BUSINESS_KIND_SHORT_LABELS[item]}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          placeholder="جستجوی عنوان…"
          className="sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              onClick={() => {
                setApproval(filter.value);
                setPage(0);
              }}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-medium",
                approval === filter.value
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {listQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            در حال بارگذاری…
          </div>
        ) : rows.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">آگهی‌ای با این فیلتر نیست.</p>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((row) => {
              const thumb = resolveStorageUrl(
                row.media?.find((item) => (item.mediaKind ?? "IMAGE") === "IMAGE")?.filePath ??
                  row.coverImage,
              );
              return (
              <li key={row.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
                <Link
                  href={`/admin/supplier-listings/${kind}/${row.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted/40">
                    {thumb ? (
                      <Image src={thumb} alt="" fill unoptimized className="object-contain" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{row.title}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      شناسه کسب‌وکار {row.businessId.toLocaleString("fa-IR")} · آگهی{" "}
                      {row.id.toLocaleString("fa-IR")}
                    </p>
                    {row.approvalStatus === "REJECTED" && row.approvalRejectReason ? (
                      <p className="mt-1 text-[11px] text-rose-700">دلیل رد: {row.approvalRejectReason}</p>
                    ) : null}
                  </div>
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                  <AdminApprovalBadge status={row.approvalStatus} />
                  <AdminEntityBadge status={row.status} />
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700"
                    disabled={review.isPending || row.approvalStatus === "APPROVED"}
                    onClick={() =>
                      review.mutate({ id: row.id, approvalStatus: "APPROVED" })
                    }
                  >
                    {busyId === row.id && review.variables?.approvalStatus === "APPROVED" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Check className="size-3.5" />
                    )}
                    تأیید
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1 rounded-lg"
                    disabled={review.isPending || row.approvalStatus === "REJECTED"}
                    onClick={() => {
                      setRejectTarget(row);
                      setRejectReason("");
                    }}
                  >
                    <X className="size-3.5" />
                    رد
                  </Button>
                </div>
              </li>
              );
            })}
          </ul>
        )}
      </div>

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            صفحه {(page + 1).toLocaleString("fa-IR")} از {pagination.totalPages.toLocaleString("fa-IR")}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              قبلی
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
            >
              بعدی
            </Button>
          </div>
        </div>
      ) : null}

      <Dialog open={rejectTarget != null} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle>رد آگهی</DialogTitle>
          </DialogHeader>
          <Textarea
            value={rejectReason}
            onChange={(event) => setRejectReason(event.target.value)}
            placeholder="دلیل رد (حداقل ۳ کاراکتر)"
            rows={3}
          />
          <DialogFooter className="gap-2 sm:justify-start">
            <Button
              type="button"
              variant="destructive"
              disabled={review.isPending || !rejectTarget || rejectReason.trim().length < 3}
              onClick={() => {
                if (!rejectTarget) return;
                review.mutate({
                  id: rejectTarget.id,
                  approvalStatus: "REJECTED",
                  approvalRejectReason: rejectReason.trim(),
                });
              }}
            >
              {review.isPending ? "…" : "ثبت رد"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>
              انصراف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
