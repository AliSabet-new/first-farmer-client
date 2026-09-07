"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Loader2, Search, User } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  AdminSelectField,
  AdminTextField,
} from "@/features/admin/components/admin-form-fields.view";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import {
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { IRAN_CENTER } from "@/features/map/map.utils";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import {
  CLIENT_SERVICE_CATEGORIES_PHASE0,
  SERVICE_CATEGORY_CONFIG,
  serviceCategoriesRequireHomeCity,
} from "@/features/service-providers/service-category.registry";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { apiForm } from "@/lib/api-client";
import {
  isValidIranPhone,
  normalizeIranPhone,
  sanitizePhoneInput,
} from "@/lib/phone";
import { cn } from "@/lib/utils";

type PhoneLookup = {
  user: {
    id: number;
    phone: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  business: { id: number; name: string; slug?: string } | null;
  child: { businessId: number; status: string; name?: string | null } | null;
};

type AdminProvisionServiceFormProps = {
  onSuccess: () => void;
};

export const AdminProvisionServiceForm = ({
  onSuccess,
}: AdminProvisionServiceFormProps) => {
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerFirstName, setOwnerFirstName] = useState("");
  const [ownerLastName, setOwnerLastName] = useState("");
  const [lookup, setLookup] = useState<PhoneLookup | null>(null);
  const [lookupPending, setLookupPending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [telegramUrl, setTelegramUrl] = useState("");
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [categories, setCategories] = useState<string[]>(["DRONE"]);
  const [coverageNationwide, setCoverageNationwide] = useState(true);
  const [coverageNotes, setCoverageNotes] = useState("");
  const [radiusKm, setRadiusKm] = useState("");
  const [presenceSharingEnabled, setPresenceSharingEnabled] = useState(false);
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [interestTags, setInterestTags] = useState("");
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const [videoBusy, setVideoBusy] = useState(false);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId);

  const alreadyActive = Boolean(lookup?.child);
  const searched = lookup !== null;
  const formLocked = !searched || alreadyActive || submitting;

  const provinceOptions = useMemo(
    () => provinces.map((item) => ({ value: String(item.id), label: item.name })),
    [provinces],
  );
  const cityOptions = useMemo(
    () => cities.map((item) => ({ value: String(item.id), label: item.name })),
    [cities],
  );

  const lookupPhone = async () => {
    const phone = sanitizePhoneInput(ownerPhone);
    if (!isValidIranPhone(phone)) {
      toast.error("شماره مالک معتبر نیست");
      return;
    }
    setLookupPending(true);
    try {
      const response = await adminApi.get<PhoneLookup>(
        "business-applications/by-phone",
        { phone: normalizeIranPhone(phone), kind: "SERVICE" },
      );
      const data = response.data;
      setLookup(data ?? null);
      if (data?.user) {
        setOwnerFirstName(data.user.firstName ?? "");
        setOwnerLastName(data.user.lastName ?? "");
        setContactPhone(data.user.phone);
      } else {
        setContactPhone(normalizeIranPhone(phone));
      }
      if (data?.child) {
        toast.error("این شماره قبلاً خدمات‌دهنده فعال دارد");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "جستجو ناموفق بود");
    } finally {
      setLookupPending(false);
    }
  };

  const requiresHomeCity = serviceCategoriesRequireHomeCity(categories);

  const handleSubmit = async () => {
    if (formLocked) return;
    if (displayName.trim().length < 3) {
      toast.error("نام نمایشی الزامی است");
      return;
    }
    if (requiresHomeCity && !cityId) {
      toast.error("شهر را انتخاب کنید");
      return;
    }
    if (categories.length === 0) {
      toast.error("حداقل یک دسته خدمات انتخاب کنید");
      return;
    }

    const phone = sanitizePhoneInput(ownerPhone);
    if (!isValidIranPhone(phone)) {
      toast.error("شماره مالک معتبر نیست");
      return;
    }

    setSubmitting(true);
    try {
      const tags = interestTags
        .split(/[،,]/)
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 30);
      const years = yearsOfExperience.trim()
        ? Number(yearsOfExperience)
        : null;
      const formData = new FormData();
      formData.append("ownerPhone", normalizeIranPhone(phone));
      if (ownerFirstName.trim()) formData.append("ownerFirstName", ownerFirstName.trim());
      if (ownerLastName.trim()) formData.append("ownerLastName", ownerLastName.trim());
      formData.append("kind", "SERVICE");
      formData.append("displayName", displayName.trim());
      if (description.trim()) formData.append("description", description.trim());
      formData.append(
        "contactPhone",
        normalizeIranPhone(contactPhone || phone),
      );
      if (whatsappPhone.trim()) {
        formData.append("whatsappPhone", sanitizePhoneInput(whatsappPhone));
      }
      if (websiteUrl.trim()) formData.append("websiteUrl", websiteUrl.trim());
      if (instagramUrl.trim()) formData.append("instagramUrl", instagramUrl.trim());
      if (telegramUrl.trim()) formData.append("telegramUrl", telegramUrl.trim());
      if (cityId) formData.append("cityId", String(cityId));
      if (latitude != null && longitude != null) {
        formData.append("latitude", String(latitude));
        formData.append("longitude", String(longitude));
      }
      if (address.trim()) formData.append("address", address.trim());
      if (videoPublicId) formData.append("videoPublicId", videoPublicId);
      formData.append(
        "kindPayload",
        JSON.stringify({
          schemaVersion: 1,
          categories,
          coverageProvinceIds: [],
          coverageNationwide,
          coverageNotes: coverageNotes.trim() || null,
          defaultServiceRadiusKm: radiusKm.trim() ? Number(radiusKm) : null,
          presenceSharingEnabled,
          yearsOfExperience: Number.isFinite(years) ? years : null,
          interestTags: tags,
          specialtyPayload: {},
        }),
      );
      if (logoFile) formData.append("logo", logoFile);
      galleryNewFiles(galleryItems).forEach((file) =>
        formData.append("gallery", file),
      );

      await apiForm.post("/admin/business-applications/provision", {
        body: formData,
      });
      toast.success("خدمات‌دهنده ثبت و فعال شد");
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ثبت ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
        <h3 className="text-sm font-semibold">جستجوی مالک با شماره</h3>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <AdminTextField
            label="شماره موبایل مالک"
            value={ownerPhone}
            onChange={(value) => setOwnerPhone(sanitizePhoneInput(value))}
            dir="ltr"
            placeholder="09xxxxxxxxx"
          />
          <Button
            type="button"
            className="self-end"
            onClick={() => void lookupPhone()}
            disabled={lookupPending}
          >
            {lookupPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
            جستجو
          </Button>
        </div>
        {searched ? (
          <div
            className={cn(
              "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[12px]",
              alreadyActive
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : lookup?.user
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-sky-200 bg-sky-50 text-sky-900",
            )}
          >
            {alreadyActive ? (
              <User className="mt-0.5 size-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            )}
            <div>
              {alreadyActive
                ? "این شماره قبلاً خدمات‌دهنده فعال دارد."
                : lookup?.user
                  ? `کاربر یافت شد: ${lookup.user.phone}`
                  : "کاربر جدید ساخته می‌شود."}
            </div>
          </div>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <AdminTextField
            label="نام"
            value={ownerFirstName}
            onChange={setOwnerFirstName}
            disabled={formLocked}
          />
          <AdminTextField
            label="نام خانوادگی"
            value={ownerLastName}
            onChange={setOwnerLastName}
            disabled={formLocked}
          />
        </div>
      </section>

      <fieldset disabled={formLocked} className="space-y-4 disabled:opacity-60">
        <section className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
          <h3 className="text-sm font-semibold">معرفی خدمات‌دهنده</h3>
          <AdminTextField
            label="نام نمایشی"
            value={displayName}
            onChange={setDisplayName}
          />
          <div className="space-y-2">
            <label className="text-sm font-medium">توضیحات</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminTextField
              label="تماس"
              value={contactPhone}
              onChange={(value) => setContactPhone(sanitizePhoneInput(value))}
              dir="ltr"
            />
            <AdminTextField
              label="واتساپ"
              value={whatsappPhone}
              onChange={(value) => setWhatsappPhone(sanitizePhoneInput(value))}
              dir="ltr"
            />
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
          <h3 className="text-sm font-semibold">دسته خدمات</h3>
          <div className="flex flex-wrap gap-2">
            {CLIENT_SERVICE_CATEGORIES_PHASE0.map((id) => {
              const selected = categories.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    setCategories((prev) =>
                      selected
                        ? prev.filter((item) => item !== id)
                        : [...prev, id],
                    )
                  }
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition",
                    selected
                      ? "bg-primary/10 text-primary ring-primary/25"
                      : "bg-background text-muted-foreground ring-border",
                  )}
                >
                  {SERVICE_CATEGORY_CONFIG[id].shortLabelFa}
                </button>
              );
            })}
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={coverageNationwide}
              onChange={(e) => setCoverageNationwide(e.target.checked)}
            />
            پوشش سراسری
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={presenceSharingEnabled}
              onChange={(e) => setPresenceSharingEnabled(e.target.checked)}
            />
            اشتراک موقعیت زنده
          </label>
          <AdminTextField
            label="شعاع خدمت (کیلومتر)"
            value={radiusKm}
            onChange={setRadiusKm}
            dir="ltr"
          />
          <AdminTextField
            label="سابقه (سال)"
            value={yearsOfExperience}
            onChange={setYearsOfExperience}
            dir="ltr"
          />
          <AdminTextField
            label="برچسب‌ها"
            value={interestTags}
            onChange={setInterestTags}
            placeholder="با ، جدا کنید"
          />
          <div className="space-y-2">
            <label className="text-sm font-medium">یادداشت پوشش</label>
            <Textarea
              value={coverageNotes}
              onChange={(e) => setCoverageNotes(e.target.value)}
              rows={2}
            />
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
          <h3 className="text-sm font-semibold">
            {requiresHomeCity ? "موقعیت" : "محل اصلی (اختیاری)"}
          </h3>
          <p className="text-[11px] text-muted-foreground">
            {requiresHomeCity
              ? "برای آزمایشگاه / مراکز ثابت، شهر الزامی است."
              : "برای خدمات متحرک لازم نیست؛ موقعیت زنده بعداً از اپ ارسال می‌شود."}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminSelectField
              label="استان"
              value={provinceId != null ? String(provinceId) : null}
              onChange={(value) => {
                setProvinceId(value ? Number(value) : null);
                setCityId(null);
              }}
              options={provinceOptions}
              isLoading={provincesLoading}
            />
            <AdminSelectField
              label="شهر"
              value={cityId != null ? String(cityId) : null}
              onChange={(value) => setCityId(value ? Number(value) : null)}
              options={cityOptions}
              isLoading={citiesLoading}
              disabled={!provinceId}
            />
          </div>
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="آدرس"
          />
          <ProductMapPicker
            latitude={latitude ?? IRAN_CENTER.latitude}
            longitude={longitude ?? IRAN_CENTER.longitude}
            markerLabel="خدمات‌دهنده"
            hideHeader
            required={false}
            onChange={(coords) => {
              if (!coords) {
                setLatitude(undefined);
                setLongitude(undefined);
                return;
              }
              setLatitude(coords.latitude);
              setLongitude(coords.longitude);
            }}
          />
        </section>

        <section className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
          <h3 className="text-sm font-semibold">رسانه</h3>
          <LogoImagePicker
            value={logoFile}
            existingUrl={null}
            onChange={setLogoFile}
            onClearExisting={() => undefined}
            label="لوگو"
          />
          <ImageGalleryPicker
            title="گالری تصاویر"
            description="حداکثر ۱۲ تصویر"
            items={galleryItems}
            onChange={setGalleryItems}
            maxCount={12}
          />
          <div className="space-y-2">
            <p className="text-[13px] font-medium">ویدیوی معرفی</p>
            <ListingVideoUploader
              channel="general"
              title={displayName || "معرفی خدمات‌دهنده"}
              size="compact"
              onPublicIdChange={setVideoPublicId}
              onBusyChange={setVideoBusy}
            />
          </div>
        </section>

        <Button
          type="button"
          className="w-full"
          disabled={formLocked || videoBusy}
          onClick={() => void handleSubmit()}
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCircle2 className="size-4" />
          )}
          ثبت و فعال‌سازی خدمات‌دهنده
        </Button>
      </fieldset>
    </div>
  );
};
