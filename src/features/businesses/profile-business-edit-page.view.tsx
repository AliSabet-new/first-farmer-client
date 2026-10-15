"use client";

import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import {
  coverageNotesFromProvinceIds,
  provinceIdsFromCoverageNotes,
} from "@/components/province-multi-select";
import { SearchMultiSelect } from "@/components/search-multi-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useMyBusinessHubById } from "@/features/businesses/api/use-my-business.api";
import { useUpdateBusiness } from "@/features/businesses/api/use-update-business.api";
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { BusinessCoworkersManager } from "@/features/businesses/components/business-coworkers-manager.view";
import type { BusinessChildProfile } from "@/features/businesses/types";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import {
  buildBusinessManageHref,
  businessKindChildFromHub,
  resolveKindGallery,
  resolveKindLogoSource,
  resolveKindTradeName,
  resolveKindVideo,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

export type ProfileBusinessEditPageViewProps = {
  businessId: number;
};

const toListingVideo = (
  video: BusinessChildProfile["media"] extends infer M
    ? M extends { video?: infer V }
      ? V
      : null
    : null,
): ListingVideo | null => {
  if (!video?.publicId) return null;
  return {
    publicId: video.publicId,
    title: video.title ?? null,
    status: (video.status as ListingVideo["status"]) ?? "ready",
    playerUrl: video.playerUrl ?? null,
    hlsUrl: video.hlsUrl ?? null,
    mp4Url: video.mp4Url ?? null,
    thumbnailUrl: video.thumbnailUrl ?? null,
    durationSec: video.durationSec ?? null,
  };
};

export const ProfileBusinessEditPageView = ({
  businessId,
}: ProfileBusinessEditPageViewProps) => {
  const router = useRouter();
  const [kindParam] = useQueryState(
    "kind",
    parseAsStringLiteral(["PRODUCT", "INPUTS", "EQUIPMENT"]),
  );
  const kind = (kindParam ?? "PRODUCT") as BusinessKind;
  const manageHref = buildBusinessManageHref(businessId, kind);
  const goBack = useNavigateBack(manageHref);
  const { data: hub, isLoading, isError } = useMyBusinessHubById(businessId);
  const shell = hub?.business?.id === businessId ? hub.business : null;
  const child = businessKindChildFromHub(hub, kind) as
    | BusinessChildProfile
    | null
    | undefined;
  const { mutate: updateBusiness, isPending } = useUpdateBusiness(businessId);
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();

  const [locationOpen, setLocationOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [telegramUrl, setTelegramUrl] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [latitude, setLatitude] = useState<number | undefined>();
  const [longitude, setLongitude] = useState<number | undefined>();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [provinceId, setProvinceId] = useState(0);
  const [cityId, setCityId] = useState(0);
  const [coverageProvinceIds, setCoverageProvinceIds] = useState<number[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const [initialVideo, setInitialVideo] = useState<ListingVideo | null>(null);
  const [initialVideoPublicId, setInitialVideoPublicId] = useState<
    string | null
  >(null);
  const [videoBusy, setVideoBusy] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const { data: cities = [], isLoading: citiesLoading } = useCities(
    provinceId || null,
  );

  useEffect(() => {
    setPrefilled(false);
  }, [kind]);

  useEffect(() => {
    if (!shell || !child || prefilled) return;

    setName(child.name?.trim() ?? "");
    setDescription(child.description ?? "");
    setContactPhone(shell.contactPhone ?? "");
    setInstagramUrl(shell.instagramUrl ?? "");
    setTelegramUrl(shell.telegramUrl ?? "");
    setWhatsappPhone(shell.whatsappPhone ?? "");
    setWebsiteUrl(shell.websiteUrl ?? "");
    setAddressLine(child.addressLine ?? child.address ?? "");
    setLatitude(child.latitude != null ? Number(child.latitude) : undefined);
    setLongitude(child.longitude != null ? Number(child.longitude) : undefined);
    setExistingLogoUrl(
      resolveStorageUrl(resolveKindLogoSource(child)) ||
        resolveKindLogoSource(child) ||
        null,
    );
    setLogoFile(null);
    setProvinceId(child.provinceId ?? shell.provinceId ?? 0);
    setCityId(child.cityId ?? shell.cityId ?? 0);
    setCoverageProvinceIds(
      child?.coverageProvinceIds?.length
        ? child.coverageProvinceIds
        : provinceIdsFromCoverageNotes(child?.coverageNotes ?? "", provinces),
    );
    const gallery = resolveKindGallery(child);
    setGalleryItems(
      gallery.map((item) => {
        const stored = (item.path || "").replace(/^\/+/, "");
        return {
          source: "existing" as const,
          path: stored,
          url: resolveStorageUrl(item.url || stored) ?? `/${stored}`,
        };
      }),
    );
    const kindVideo = resolveKindVideo(child);
    const nextVideoPublicId = kindVideo.videoPublicId;
    setVideoPublicId(nextVideoPublicId);
    setInitialVideoPublicId(nextVideoPublicId);
    setInitialVideo(toListingVideo(kindVideo.video ?? null));
    setPrefilled(true);
  }, [shell, child, prefilled, provinces]);

  useEffect(() => {
    if (!prefilled || !shell || !child || provinces.length === 0) return;
    if (coverageProvinceIds.length > 0) return;
    const fromChildIds = child.coverageProvinceIds ?? [];
    if (fromChildIds.length > 0) {
      setCoverageProvinceIds(fromChildIds);
      return;
    }
    const fromNotes = provinceIdsFromCoverageNotes(
      child.coverageNotes ?? "",
      provinces,
    );
    if (fromNotes.length > 0) setCoverageProvinceIds(fromNotes);
  }, [shell, child, coverageProvinceIds.length, prefilled, provinces]);

  const provinceLabel = useMemo(
    () => provinces.find((p) => p.id === provinceId)?.name ?? null,
    [provinces, provinceId],
  );
  const cityLabel = useMemo(
    () => cities.find((c) => c.id === cityId)?.name ?? null,
    [cities, cityId],
  );
  const locationLabel =
    provinceLabel && cityLabel
      ? `${provinceLabel}، ${cityLabel}`
      : provinceLabel;

  const coverageOptions = useMemo(
    () =>
      provinces.map((province) => ({
        id: String(province.id),
        label: province.name,
      })),
    [provinces],
  );

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (videoBusy) return;
    if (!logoFile && !existingLogoUrl) {
      toast.error("لوگو الزامی است");
      return;
    }

    updateBusiness(
      {
        kind,
        name: name.trim(),
        description: description || null,
        contactPhone: contactPhone || undefined,
        instagramUrl: instagramUrl.trim() || null,
        telegramUrl: telegramUrl.trim() || null,
        whatsappPhone: whatsappPhone.trim() || null,
        websiteUrl: websiteUrl.trim() || null,
        addressLine: addressLine || null,
        latitude,
        longitude,
        provinceId: provinceId || undefined,
        cityId: cityId || undefined,
        coverageProvinceIds,
        coverageNotes:
          coverageNotesFromProvinceIds(coverageProvinceIds, provinces) || null,
        logo: logoFile,
        clearLogo: false,
        gallery: galleryNewFiles(galleryItems),
        keptGalleryPaths: galleryKeptPaths(galleryItems),
        videoPublicId: videoPublicId || undefined,
        clearVideo: !videoPublicId && Boolean(initialVideoPublicId),
        businessId,
      },
      { onSuccess: () => router.replace(manageHref) },
    );
  };

  if (isLoading || (!prefilled && shell)) {
    return (
      <div
        className="mx-auto min-h-dvh max-w-md space-y-4 bg-muted/30 px-5 py-5"
        dir="rtl"
      >
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !shell || !child) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">کسب‌وکار یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/profile/business")}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title="ویرایش کسب‌وکار"
        subtitle={name || resolveKindTradeName(child)}
        onBack={goBack}
        right={
          <Button type="button" variant="ghost" size="sm" onClick={goBack}>
            انصراف
          </Button>
        }
      />

      <form
        onSubmit={onSubmit}
        className={cn("space-y-4 px-4 pb-5", MOBILE_FIXED_HEADER_PT)}
      >
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div>
            <label className="text-[13px] font-medium">نام کسب‌وکار</label>
            <Input
              className="mt-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
              placeholder="نام نمایشی این فعالیت"
            />
          </div>
          <div>
            <label className="text-[13px] font-medium">معرفی</label>
            <Textarea
              className="mt-1"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isPending}
              placeholder="توضیح کوتاه درباره کسب‌وکار شما"
            />
          </div>
          <div>
            <label className="text-[13px] font-medium">شماره تماس</label>
            <Input
              className="mt-1"
              dir="ltr"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              disabled={isPending}
            />
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div>
            <p className="text-[13px] font-medium">
              شبکه‌های اجتماعی و وب‌سایت
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              همه موارد اختیاری هستند.
            </p>
          </div>
          <div>
            <label className="text-[13px] font-medium">اینستاگرام</label>
            <Input
              className="mt-1 rounded-xl"
              dir="ltr"
              placeholder="@business"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              disabled={isPending}
            />
          </div>
          <div>
            <label className="text-[13px] font-medium">تلگرام</label>
            <Input
              className="mt-1 rounded-xl"
              dir="ltr"
              placeholder="@business"
              value={telegramUrl}
              onChange={(e) => setTelegramUrl(e.target.value)}
              disabled={isPending}
            />
          </div>
          <div>
            <label className="text-[13px] font-medium">
              واتساپ (اگر متفاوت است)
            </label>
            <Input
              className="mt-1 rounded-xl"
              dir="ltr"
              placeholder="09..."
              value={whatsappPhone}
              onChange={(e) => setWhatsappPhone(e.target.value)}
              disabled={isPending}
            />
          </div>
          <div>
            <label className="text-[13px] font-medium">وب‌سایت</label>
            <Input
              className="mt-1 rounded-xl"
              dir="ltr"
              placeholder="https://"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              disabled={isPending}
            />
          </div>
          <LogoImagePicker
            value={logoFile}
            existingUrl={existingLogoUrl}
            onChange={setLogoFile}
            onClearExisting={() => setExistingLogoUrl(null)}
            disabled={isPending}
            label="لوگو کسب‌وکار *"
            hint="لوگو الزامی است"
          />
          {!logoFile && !existingLogoUrl ? (
            <p className="text-[12px] text-destructive">لوگو الزامی است</p>
          ) : null}
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <MobileSearchPickerRow
            label="موقعیت"
            value={locationLabel}
            placeholder="انتخاب استان و شهر"
            icon={<MapPin className="h-5 w-5" />}
            isLoading={provincesLoading}
            onClick={() => setLocationOpen(true)}
          />
          <div>
            <label className="text-[13px] font-medium">آدرس دقیق</label>
            <Input
              className="mt-1 rounded-xl"
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="خیابان، کوچه، پلاک..."
              disabled={isPending}
            />
          </div>
          <ProductMapPicker
            latitude={latitude}
            longitude={longitude}
            markerLabel="کسب‌وکار"
            hideHeader
            disabled={isPending}
            onChange={(coords) => {
              setLatitude(coords?.latitude);
              setLongitude(coords?.longitude);
            }}
          />
          <SearchMultiSelect
            label="استان‌های تحت پوشش"
            hint="استان‌هایی که پوشش می‌دهید را جستجو و انتخاب کنید"
            placeholder="انتخاب استان‌های پوشش"
            searchPlaceholder="جستجوی استان..."
            options={coverageOptions}
            value={coverageProvinceIds.map(String)}
            onChange={(selected) =>
              setCoverageProvinceIds(
                selected
                  .map((id) => Number(id))
                  .filter((id) => Number.isFinite(id) && id > 0),
              )
            }
            allowCustom={false}
            maxItems={40}
            disabled={isPending || provincesLoading}
          />
        </section>

        {kind === "PRODUCT" ? (
          <section className="rounded-2xl border border-border bg-card p-4">
            <BusinessCoworkersManager businessId={businessId} />
          </section>
        ) : null}

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <ImageGalleryPicker
            title="گالری تصاویر"
            description="تصاویر عمومی پروفایل — حداکثر ۱۲ عدد"
            items={galleryItems}
            onChange={setGalleryItems}
            maxCount={12}
            disabled={isPending}
          />
          <div className="space-y-2">
            <p className="text-[13px] font-medium">ویدیوی معرفی</p>
            <ListingVideoUploader
              channel="products"
              size="compact"
              disabled={isPending}
              initialVideo={initialVideo}
              onPublicIdChange={setVideoPublicId}
              onBusyChange={setVideoBusy}
            />
          </div>
        </section>

        <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <Button
            type="submit"
            className="w-full rounded-xl py-5"
            disabled={isPending || videoBusy}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال ذخیره...
              </>
            ) : (
              "ذخیره تغییرات"
            )}
          </Button>
        </div>
      </form>

      <ProductLocationSheet
        open={locationOpen}
        onOpenChange={setLocationOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        onProvinceChange={(id) => {
          setProvinceId(id ?? 0);
          setCityId(0);
        }}
        onCityChange={(id) => setCityId(id ?? 0)}
      />
    </div>
  );
};
