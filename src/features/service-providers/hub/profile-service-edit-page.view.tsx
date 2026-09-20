"use client";

import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { useEffect, useMemo, useState } from "react";
import { Loader2, MapPin } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import {
  resolveKindGallery,
  resolveKindLogoSource,
  resolveKindVideo,
} from "@/features/businesses/business-kind";
import type { ServiceBusinessHubProfile } from "@/features/businesses/types";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { useUpdateServiceProfile } from "@/features/service-providers/api/use-update-service-profile.api";
import {
  CLIENT_SERVICE_CATEGORIES_PHASE0,
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

const CATEGORY_PARAMS = [
  ...CLIENT_SERVICE_CATEGORIES_PHASE0,
] as [ServiceCategoryPhase0, ...ServiceCategoryPhase0[]];

const toListingVideo = (
  video: ServiceBusinessHubProfile["media"] extends infer M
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

export const ProfileServiceEditPageView = () => {
  const router = useRouter();
  const [categoryParam, setCategoryParam] = useQueryState(
    "category",
    parseAsStringLiteral(CATEGORY_PARAMS),
  );
  const { data: hub, isLoading, isError } = useMyBusinessHub();
  const service = hub?.service ?? null;
  const categories = useMemo(
    () => (service?.categories ?? []).filter(isServiceCategoryPhase0),
    [service?.categories],
  );
  const category: ServiceCategoryPhase0 =
    (categoryParam && categories.includes(categoryParam)
      ? categoryParam
      : null) ??
    categories[0] ??
    "DRONE";
  const config = SERVICE_CATEGORY_CONFIG[category];
  const manageHref = serviceManagePath(category);
  const goBack = useNavigateBack(manageHref);
  const { mutate: updateProfile, isPending } = useUpdateServiceProfile();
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
  const [coverageNationwide, setCoverageNationwide] = useState(false);
  const [presenceSharingEnabled, setPresenceSharingEnabled] = useState(false);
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
  const isLive = config.supportsLivePresence;

  useEffect(() => {
    if (!service || prefilled) return;

    setName(service.name?.trim() ?? "");
    setDescription(service.description ?? "");
    setContactPhone(service.contactPhone ?? "");
    setInstagramUrl(service.instagramUrl ?? "");
    setTelegramUrl(service.telegramUrl ?? "");
    setWhatsappPhone(service.whatsappPhone ?? "");
    setWebsiteUrl(service.websiteUrl ?? "");
    setAddressLine(service.addressLine ?? service.address ?? "");
    setLatitude(
      service.latitude != null ? Number(service.latitude) : undefined,
    );
    setLongitude(
      service.longitude != null ? Number(service.longitude) : undefined,
    );
    setExistingLogoUrl(
      resolveStorageUrl(resolveKindLogoSource(service)) ||
        resolveKindLogoSource(service) ||
        null,
    );
    setLogoFile(null);
    setProvinceId(service.provinceId ?? 0);
    setCityId(service.cityId ?? 0);
    setCoverageNationwide(Boolean(service.coverageNationwide));
    setCoverageProvinceIds(
      service.coverageProvinceIds?.length
        ? service.coverageProvinceIds
        : provinceIdsFromCoverageNotes(service.coverageNotes ?? "", provinces),
    );
    setPresenceSharingEnabled(Boolean(service.presenceSharingEnabled));
    const gallery = resolveKindGallery(service);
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
    const kindVideo = resolveKindVideo(service);
    const nextVideoPublicId = kindVideo.videoPublicId;
    setVideoPublicId(nextVideoPublicId);
    setInitialVideoPublicId(nextVideoPublicId);
    setInitialVideo(toListingVideo(kindVideo.video ?? null));
    setPrefilled(true);
  }, [service, prefilled, provinces]);

  useEffect(() => {
    if (!prefilled || !service || provinces.length === 0) return;
    if (coverageNationwide || coverageProvinceIds.length > 0) return;
    const fromNotes = provinceIdsFromCoverageNotes(
      service.coverageNotes ?? "",
      provinces,
    );
    if (fromNotes.length > 0) setCoverageProvinceIds(fromNotes);
  }, [
    service,
    coverageNationwide,
    coverageProvinceIds.length,
    prefilled,
    provinces,
  ]);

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
    if (videoBusy) {
      toast.error("لطفاً تا اتمام آپلود ویدیو صبر کنید");
      return;
    }
    if (!name.trim()) {
      toast.error("نام نمایشی را وارد کنید");
      return;
    }
    if (description.trim().length < 10) {
      toast.error("معرفی باید حداقل ۱۰ کاراکتر باشد");
      return;
    }
    if (!addressLine.trim()) {
      toast.error("آدرس را وارد کنید");
      return;
    }
    if (latitude == null || longitude == null) {
      toast.error("موقعیت روی نقشه الزامی است");
      return;
    }
    if (!logoFile && !existingLogoUrl) {
      toast.error("لوگو الزامی است");
      return;
    }

    updateProfile(
      {
        name: name.trim(),
        description: description.trim(),
        contactPhone: contactPhone.trim() || null,
        instagramUrl: instagramUrl.trim() || null,
        telegramUrl: telegramUrl.trim() || null,
        whatsappPhone: whatsappPhone.trim() || null,
        websiteUrl: websiteUrl.trim() || null,
        addressLine: addressLine.trim(),
        latitude,
        longitude,
        cityId: cityId > 0 ? cityId : null,
        coverageNationwide,
        coverageProvinceIds: coverageNationwide ? [] : coverageProvinceIds,
        coverageNotes: coverageNationwide
          ? null
          : coverageNotesFromProvinceIds(coverageProvinceIds, provinces) ||
            null,
        presenceSharingEnabled: isLive ? presenceSharingEnabled : false,
        logo: logoFile,
        clearLogo: false,
        gallery: galleryNewFiles(galleryItems),
        keptGalleryPaths: galleryKeptPaths(galleryItems),
        videoPublicId: videoPublicId || undefined,
        clearVideo: !videoPublicId && Boolean(initialVideoPublicId),
      },
      { onSuccess: () => router.replace(manageHref) },
    );
  };

  if (isLoading) {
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

  if (isError || !service) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">
          پروفایل خدمات یافت نشد
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push(PROFILE_SERVICE_PATH)}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  if (!prefilled) {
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

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title="ویرایش پروفایل خدمت"
        subtitle={name || config.labelFa}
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
        {categories.length > 1 ? (
          <section className="rounded-2xl border border-border bg-card p-3">
            <p className="mb-2 text-[12px] font-medium text-muted-foreground">
              دسته فعال
            </p>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => void setCategoryParam(id)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
                    id === category
                      ? "bg-emerald-600 text-white"
                      : "bg-muted text-foreground hover:bg-muted/80",
                  )}
                >
                  {SERVICE_CATEGORY_CONFIG[id].shortLabelFa}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div>
            <label className="text-[13px] font-medium">نام نمایشی</label>
            <Input
              className="mt-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
              placeholder="نام خدمات‌دهنده"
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
              placeholder="توضیح کوتاه درباره خدمات شما"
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
              placeholder="@service"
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
              placeholder="@service"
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
            label="لوگو / تصویر پروفایل *"
            hint="لوگو الزامی است"
          />
          {!logoFile && !existingLogoUrl ? (
            <p className="text-[12px] text-destructive">لوگو الزامی است</p>
          ) : null}
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <MobileSearchPickerRow
            label="استان و شهر (اختیاری)"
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
            markerLabel="محل فعالیت"
            hideHeader
            disabled={isPending}
            onChange={(coords) => {
              setLatitude(coords?.latitude);
              setLongitude(coords?.longitude);
            }}
          />
          <div className="flex items-center justify-between rounded-xl border px-3 py-2.5">
            <div className="space-y-0.5 pe-3">
              <p className="text-[13px] font-medium">پوشش سراسر کشور</p>
              <p className="text-[11px] text-muted-foreground">
                اگر فقط چند استان را پوشش می‌دهید، خاموش بگذارید.
              </p>
            </div>
            <Switch
              checked={coverageNationwide}
              onCheckedChange={(checked) => {
                setCoverageNationwide(checked);
                if (checked) setCoverageProvinceIds([]);
              }}
              disabled={isPending}
            />
          </div>
          {!coverageNationwide ? (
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
          ) : null}
          {isLive ? (
            <div className="flex items-center justify-between rounded-xl border px-3 py-2.5">
              <div className="space-y-0.5 pe-3">
                <p className="text-[13px] font-medium">اشتراک موقعیت زنده</p>
                <p className="text-[11px] text-muted-foreground">
                  نمایش موقعیت لحظه‌ای روی نقشه کشاورزان
                </p>
              </div>
              <Switch
                checked={presenceSharingEnabled}
                onCheckedChange={setPresenceSharingEnabled}
                disabled={isPending}
              />
            </div>
          ) : null}
        </section>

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
