"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  MapPin,
  Package,
  Phone,
  ShoppingCart,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessBySlug } from "@/features/businesses/api/use-business-by-slug.api";
import { BusinessRequestSheet } from "@/features/businesses/components/business-request-sheet.view";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";

export type BusinessDetailViewProps = {
  slug: string;
};

export const BusinessDetailView = ({ slug }: BusinessDetailViewProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: business, isLoading, isError } = useBusinessBySlug(slug);
  const [requestOpen, setRequestOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-6">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !business) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground">تأمین‌کننده یافت نشد</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/suppliers")}>
          بازگشت
        </Button>
      </div>
    );
  }

  const owner = business.owner;
  const displayName = owner ? profileDisplayName(owner) : business.name;
  const location = [business.cityName, business.provinceName].filter(Boolean).join("، ");
  const avatarUrl = resolveStorageUrl(owner?.avatar || business.logoPath || business.logoUrl);
  const products = business.products ?? [];
  const productsCount = business.productsCount ?? products.length;
  const isOwnBusiness =
    Boolean(profile?.id) &&
    (business.ownerUserId === profile?.id || owner?.id === profile?.id);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="truncate text-[15px] font-bold">پروفایل تأمین‌کننده</h1>
        </div>
      </header>

      <main className="space-y-5 px-4 py-5">
        <section className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-16">
              {avatarUrl ? <AvatarImage src={avatarUrl} alt="" className="object-cover" /> : null}
              <AvatarFallback className="bg-muted text-lg font-semibold text-muted-foreground">
                {profileInitials(owner ?? { firstName: displayName })}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <h2 className="truncate text-base font-bold">{displayName}</h2>
                {owner?.isVerified ? (
                  <BadgeCheck className="size-4 shrink-0 text-secondary" aria-label="تأیید شده" />
                ) : null}
              </div>
              {location ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3" />
                  {location}
                </p>
              ) : null}
              {business.contactPhone ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground" dir="ltr">
                  <Phone className="size-3" />
                  {business.contactPhone}
                </p>
              ) : null}
              {productsCount > 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {productsCount.toLocaleString("fa-IR")} محصول فعال
                </p>
              ) : null}
            </div>
          </div>

          {owner?.id ? (
            <Button asChild variant="outline" size="sm" className="mt-4 w-full">
              <Link href={`/users/${owner.id}`}>مشاهده پروفایل کاربری</Link>
            </Button>
          ) : null}

          {business.description ? (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{business.description}</p>
          ) : null}

          {(business.capacityNotes || business.coverageNotes) && (
            <div className="mt-4 space-y-2">
              {business.capacityNotes ? (
                <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs">
                  <span className="font-medium">ظرفیت: </span>
                  {business.capacityNotes}
                </div>
              ) : null}
              {business.coverageNotes ? (
                <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs">
                  <span className="font-medium">پوشش: </span>
                  {business.coverageNotes}
                </div>
              ) : null}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold">محصولات تأمین</h3>
            {productsCount > 0 ? (
              <span className="text-xs text-muted-foreground">
                {productsCount.toLocaleString("fa-IR")} مورد
              </span>
            ) : null}
          </div>
          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-8 text-center">
              <Package className="mx-auto size-8 text-muted-foreground/40" />
              <p className="mt-2 text-xs text-muted-foreground">هنوز محصولی ثبت نشده</p>
            </div>
          ) : (
            products.map((product) => {
              const cover = resolveStorageUrl(product.coverImage);
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition hover:border-primary/30 active:scale-[0.99]"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover} alt="" className="size-full object-cover" />
                    ) : (
                      <div className="flex size-full items-center justify-center text-muted-foreground">
                        <Package className="size-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{product.title || "بدون عنوان"}</p>
                    <p className="mt-1 text-sm font-bold text-primary">{formatPrice(product.price)}</p>
                    {product.cityName ? (
                      <p className="mt-1 text-[11px] text-muted-foreground">{product.cityName}</p>
                    ) : null}
                  </div>
                </Link>
              );
            })
          )}
        </section>
      </main>

      {!isOwnBusiness ? (
        <footer className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto max-w-md">
            <Button className="w-full" onClick={() => setRequestOpen(true)}>
              <ShoppingCart className="size-4" />
              درخواست مستقیم از این تأمین‌کننده
            </Button>
          </div>
        </footer>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto max-w-md">
            <Button asChild variant="outline" className="w-full">
              <Link href={`/profile/business/${business.id}`}>مدیریت این کسب‌وکار</Link>
            </Button>
          </div>
        </footer>
      )}

      {!isOwnBusiness ? (
        <BusinessRequestSheet
          open={requestOpen}
          onOpenChange={setRequestOpen}
          businessId={business.id}
          businessName={displayName}
          visibility="DIRECT"
        />
      ) : null}
    </div>
  );
};
