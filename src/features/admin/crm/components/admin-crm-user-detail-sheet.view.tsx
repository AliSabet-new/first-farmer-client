"use client";

import Link from "next/link";
import { FileText, Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { useAdminCrmUser } from "@/features/admin/crm/api/use-admin-crm.api";
import { toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { profileDisplayName } from "@/features/profile/profile.utils";

type AdminCrmUserDetailSheetProps = {
  userId: number | null;
  onClose: () => void;
};

export const AdminCrmUserDetailSheet = ({ userId, onClose }: AdminCrmUserDetailSheetProps) => {
  const { data, isLoading } = useAdminCrmUser(userId);

  return (
    <Sheet open={userId != null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="left" className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl" dir="rtl">
        <SheetHeader className="border-b px-6 py-5 text-right">
          <SheetTitle className="text-lg">جزئیات کاربر</SheetTitle>
          <SheetDescription>{data ? profileDisplayName(data) : "در حال بارگذاری..."}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : data ? (
            <div className="space-y-6">
              <div className="grid gap-3 rounded-xl border bg-muted/20 p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">موبایل</p>
                  <p className="font-medium" dir="ltr">
                    {data.phone}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">ایمیل</p>
                  <p className="font-medium">{data.email || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">تاریخ ثبت‌نام</p>
                  <p className="font-medium">{toPersianDate(data.createdAt)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">وضعیت</p>
                  <AdminEntityBadge status={data.status} />
                </div>
                <div>
                  <p className="text-muted-foreground">ورود</p>
                  <p className="font-medium">
                    {data.lastEntryChannel === "app"
                      ? "اپلیکیشن"
                      : data.lastEntryChannel === "web"
                        ? "وب"
                        : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">تعداد محصولات</p>
                  <p className="font-semibold text-blue-600">{data.ownerProductsCount.toLocaleString("fa-IR")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">تعداد آگهی‌ها</p>
                  <p className="font-semibold text-emerald-600">{data.classifiedAdsCount.toLocaleString("fa-IR")}</p>
                </div>
              </div>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Package className="size-4 text-blue-600" />
                  <h3 className="font-medium">محصولات ثبت‌شده</h3>
                  <Badge variant="secondary">{data.ownerProducts.length.toLocaleString("fa-IR")}</Badge>
                </div>
                {data.ownerProducts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">محصولی ثبت نشده است.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.ownerProducts.map((item) => (
                      <li key={item.id} className="rounded-lg border p-3 text-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium">{item.title || `محصول #${item.id}`}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{toPersianDate(item.createdAt)}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <AdminEntityBadge status={item.status} />
                            <Badge variant="outline" className="text-[10px]">
                              {item.approvalStatus}
                            </Badge>
                          </div>
                        </div>
                        <Link
                          href={`/admin/owner-products/${item.id}/edit`}
                          className="mt-2 inline-block text-xs text-primary hover:underline"
                          onClick={onClose}
                        >
                          مشاهده در پنل
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-emerald-600" />
                  <h3 className="font-medium">آگهی‌های ثبت‌شده</h3>
                  <Badge variant="secondary">{data.classifiedAds.length.toLocaleString("fa-IR")}</Badge>
                </div>
                {data.classifiedAds.length === 0 ? (
                  <p className="text-sm text-muted-foreground">آگهی ثبت نشده است.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.classifiedAds.map((item) => (
                      <li key={item.id} className="rounded-lg border p-3 text-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium">{item.title || `آگهی #${item.id}`}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{toPersianDate(item.createdAt)}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <AdminEntityBadge status={item.status} />
                            <Badge variant="outline" className="text-[10px]">
                              {item.approvalStatus}
                            </Badge>
                          </div>
                        </div>
                        <Link
                          href={`/admin/classified-listings/${item.id}/edit`}
                          className="mt-2 inline-block text-xs text-primary hover:underline"
                          onClick={onClose}
                        >
                          مشاهده در پنل
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};
