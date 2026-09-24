"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsStringLiteral, useQueryState } from "nuqs";
import { useQuery } from "@tanstack/react-query";
import { Loader2, PackagePlus, Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { useDebounce } from "@/hooks/use-debounce";
import { ADMIN_SEARCH_DEBOUNCE_MS } from "@/features/admin/utils/admin-format.utils";
import {
  BUSINESS_KIND_SHORT_LABELS,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import {
  adminSupplierCatalogAddLabel,
  adminSupplierListingNewHref,
} from "@/features/businesses/api/listing-owner-path";
import { SupplierProductCreatePageView } from "@/features/supplier-products/create/supplier-product-create-page.view";
import { cn } from "@/lib/utils";

type GoodsKind = BusinessKind;

type AdminBusinessRow = {
  id: number;
  name: string;
  status: string;
  ownerPhone?: string | null;
  contactPhone?: string | null;
  kinds?: string[];
  stacks?: Array<{ kind: GoodsKind; name: string; status: string }>;
};

const KIND_OPTIONS = [
  { value: "PRODUCT", label: "محصول" },
  { value: "INPUTS", label: "نهاده" },
  { value: "EQUIPMENT", label: "تجهیزات" },
];

const resolveKinds = (row: AdminBusinessRow): GoodsKind[] => {
  if (Array.isArray(row.kinds) && row.kinds.length > 0) {
    return row.kinds.filter((kind): kind is GoodsKind =>
      kind === "PRODUCT" || kind === "INPUTS" || kind === "EQUIPMENT",
    );
  }
  return (row.stacks ?? [])
    .filter((stack) => stack.status === "ACTIVE")
    .map((stack) => stack.kind);
};

export const AdminSupplierListingCreatePage = () => {
  const router = useRouter();
  const [businessId] = useQueryState("businessId", parseAsInteger);
  const [kind] = useQueryState(
    "kind",
    parseAsStringLiteral(["PRODUCT", "INPUTS", "EQUIPMENT"]).withDefault("PRODUCT"),
  );
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<GoodsKind>(kind);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setKindFilter(kind);
  }, [kind]);

  const listQuery = useQuery({
    queryKey: ["admin", "businesses", "listing-picker", debouncedSearch],
    enabled: businessId == null,
    queryFn: async () => {
      const response = await adminApi.list<AdminBusinessRow>("businesses", {
        page: 0,
        limit: 20,
        search: debouncedSearch || undefined,
        status: "ACTIVE",
      });
      return response.data;
    },
  });

  const rows = listQuery.data?.data ?? [];

  const matchingRows = useMemo(
    () =>
      rows.filter((row) => {
        const kinds = resolveKinds(row);
        return kinds.includes(kindFilter);
      }),
    [kindFilter, rows],
  );

  if (businessId != null && businessId > 0) {
    return (
      <SupplierProductCreatePageView
        asAdmin
        businessId={businessId}
        kind={kind}
      />
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <AdminPageHeader
        title="ثبت محصول، نهاده یا تجهیزات برای تأمین‌کننده"
        description="تأمین‌کننده و نوع کاتالوگ را انتخاب کنید؛ فرم همان فرم مدیر کسب‌وکار است."
        action={
          <Link
            href="/admin/businesses"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            تأمین‌کنندگان
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <label className="block space-y-1.5">
          <span className="text-[12px] font-semibold text-muted-foreground">
            جستجو نام یا تلفن
          </span>
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="نام تأمین‌کننده یا شماره مالک…"
              className="h-11 pr-9"
            />
          </div>
        </label>
        <AdminSelectField
          label="نوع کاتالوگ"
          value={kindFilter}
          onChange={(value) => setKindFilter((value as GoodsKind) || "PRODUCT")}
          options={KIND_OPTIONS}
        />
      </div>

      {listQuery.isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : matchingRows.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          تأمین‌کننده فعالی با این نوع فعالیت پیدا نشد.
        </p>
      ) : (
        <ul className="space-y-2">
          {matchingRows.map((row) => {
            const kinds = resolveKinds(row);
            return (
              <li key={row.id}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-right transition hover:border-primary/40 hover:bg-primary/5",
                  )}
                  onClick={() =>
                    router.push(adminSupplierListingNewHref(row.id, kindFilter))
                  }
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{row.name}</p>
                    <p className="truncate text-xs text-muted-foreground" dir="ltr">
                      {row.ownerPhone ?? row.contactPhone ?? "—"}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {kinds
                        .map((item) => BUSINESS_KIND_SHORT_LABELS[item])
                        .join("، ")}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-primary">
                    <PackagePlus className="size-4" />
                    {adminSupplierCatalogAddLabel(kindFilter)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-[11px] text-muted-foreground">
        فقط تأمین‌کننده فعال با همان نوع فعالیت می‌تواند محصول، نهاده یا تجهیزات
        بگیرد. از صفحه جزئیات تأمین‌کننده هم می‌توانید مستقیم ثبت کنید.
      </p>
    </div>
  );
};
