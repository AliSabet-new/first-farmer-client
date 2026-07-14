"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Images,
  Loader2,
  Plus,
  Search,
  Star,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AdminSelectField,
  AdminTextareaField,
  AdminTextField,
  APPROVAL_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  resolveCategoryAttributePreset,
  shouldShowAgricultureTimingFields,
} from "@/features/ads/create/utils/category-attribute-presets";
import {
  APPROVAL_STATUS_LABELS,
  LISTING_TYPE_LABELS,
} from "@/features/admin/utils/admin-labels.utils";
import { toPersianPriceHint } from "@/features/admin/utils/admin-format.utils";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { ProductDatePicker } from "@/features/products/create/components/product-date-picker.view";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import {
  PROCESS_STATUS_OPTIONS,
  shouldClearHarvestedAtOnStatusChange,
  shouldShowHarvestDatePicker,
} from "@/features/products/utils/process-status";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";

type OwnerPhoneSearchUser = {
  id: number;
  phone: string;
  firstName?: string | null;
  lastName?: string | null;
};

type OwnerPhoneSearchItem = {
  id: number;
  title?: string | null;
  price?: string | number | null;
  approvalStatus?: string | null;
  coverImage?: string | null;
  cityName?: string | null;
  provinceName?: string | null;
};

const normalizeOwnerPhone = (raw: string) => {
  let cleaned = raw.replace(/\s+/g, "");
  if (cleaned.startsWith("+98")) cleaned = cleaned.slice(3);
  if (cleaned && !cleaned.startsWith("0")) cleaned = `0${cleaned}`;
  return cleaned;
};

const LISTING_TYPE_OPTIONS = Object.entries(LISTING_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
);

type ListingFormProps = {
  record?: Record<string, unknown>;
  mode: "create" | "edit";
  isPending: boolean;
  onSave: (body: Record<string, unknown>, mediaFiles?: File[]) => void;
  kind: "classified" | "owner-product";
};

export const AdminListingForm = ({
  record,
  mode,
  isPending,
  onSave,
  kind,
}: ListingFormProps) => {
  const [userId, setUserId] = useState(String(record?.userId ?? ""));
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerFirstName, setOwnerFirstName] = useState("");
  const [ownerLastName, setOwnerLastName] = useState("");
  const [sendSms, setSendSms] = useState(true);
  const [title, setTitle] = useState(String(record?.title ?? ""));
  const [description, setDescription] = useState(
    String(record?.description ?? ""),
  );
  const [approvalStatus, setApprovalStatus] = useState(
    String(record?.approvalStatus ?? "PENDING"),
  );
  const [approvalRejectReason, setApprovalRejectReason] = useState(
    String(record?.approvalRejectReason ?? ""),
  );
  const [rejectReasonError, setRejectReasonError] = useState<string | null>(null);
  const [listingType, setListingType] = useState(
    String(record?.listingType ?? "SALE"),
  );
  const [price, setPrice] = useState(String(record?.price ?? ""));
  const [discount, setDiscount] = useState(String(record?.discount ?? ""));
  const [isFixedPrice, setIsFixedPrice] = useState(
    Boolean(record?.isFixedPrice ?? true),
  );
  const [isNegotiable, setIsNegotiable] = useState(
    Boolean(record?.isNegotiable ?? false),
  );
  const [isExchangeable, setIsExchangeable] = useState(
    Boolean(record?.isExchangeable ?? false),
  );
  const [phone, setPhone] = useState(
    String(record?.contactPhone ?? record?.phone ?? ""),
  );
  const [provinceId, setProvinceId] = useState(
    String(record?.provinceId ?? ""),
  );
  const [cityId, setCityId] = useState(String(record?.cityId ?? ""));
  const [categoryId, setCategoryId] = useState(
    String(record?.categoryId ?? ""),
  );
  const [weight, setWeight] = useState(String(record?.weight ?? ""));
  const [plantedAt, setPlantedAt] = useState(
    String(record?.plantedAt ? String(record.plantedAt).slice(0, 10) : ""),
  );
  const [harvestedAt, setHarvestedAt] = useState(
    String(record?.harvestedAt ? String(record.harvestedAt).slice(0, 10) : ""),
  );
  const [processStatus, setProcessStatus] = useState(
    String(record?.processStatus ?? ""),
  );
  const [attributes, setAttributes] = useState<Record<string, unknown>>(
    record?.attributes && typeof record.attributes === "object"
      ? (record.attributes as Record<string, unknown>)
      : {},
  );
  const [videoPublicId, setVideoPublicId] = useState("");
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [ownerPickerOpen, setOwnerPickerOpen] = useState(false);
  const [isPhoneSearched, setIsPhoneSearched] = useState(false);
  const [phoneSearchLoading, setPhoneSearchLoading] = useState(false);
  const [showPhoneResults, setShowPhoneResults] = useState(true);
  const [phoneSearchUser, setPhoneSearchUser] = useState<OwnerPhoneSearchUser | null>(null);
  const [phoneSearchItems, setPhoneSearchItems] = useState<OwnerPhoneSearchItem[]>([]);
  const [phoneResultIndex, setPhoneResultIndex] = useState(0);

  const { data: provinces = [] } = useProvinces();
  const { data: cities = [] } = useCities(Number(provinceId) || undefined);
  const { data: categories = [] } = useProductCategories(
    kind === "classified" ? "CLASSIFIED" : "OWNER_PRODUCT",
  );
  const usersQuery = useQuery({
    queryKey: ["admin", "users", "owner-picker"],
    enabled: ownerPickerOpen,
    queryFn: async () => {
      const response = await adminApi.list<{
        id: number;
        firstName?: string | null;
        lastName?: string | null;
        phone?: string | null;
      }>("users", {
        page: 0,
        limit: 100,
      });
      return response.data.data;
    },
  });

  useEffect(() => {
    if (!record) return;
    setUserId(String(record.userId ?? ""));
    setTitle(String(record.title ?? ""));
    setDescription(String(record.description ?? ""));
    setApprovalStatus(String(record.approvalStatus ?? "PENDING"));
    setApprovalRejectReason(String(record.approvalRejectReason ?? ""));
    setRejectReasonError(null);
    setListingType(String(record.listingType ?? "SALE"));
    setPrice(String(record.price ?? ""));
    setDiscount(String(record.discount ?? ""));
    setIsFixedPrice(Boolean(record.isFixedPrice ?? true));
    setIsNegotiable(Boolean(record.isNegotiable ?? false));
    setIsExchangeable(Boolean(record.isExchangeable ?? false));
    setPhone(String(record.contactPhone ?? record.phone ?? ""));
    setProvinceId(String(record.provinceId ?? ""));
    setCityId(String(record.cityId ?? ""));
    setCategoryId(String(record.categoryId ?? ""));
    setWeight(String(record.weight ?? ""));
    setPlantedAt(
      String(record.plantedAt ? String(record.plantedAt).slice(0, 10) : ""),
    );
    setHarvestedAt(
      String(record.harvestedAt ? String(record.harvestedAt).slice(0, 10) : ""),
    );
    setProcessStatus(String(record.processStatus ?? ""));
    setAttributes(
      record.attributes && typeof record.attributes === "object"
        ? (record.attributes as Record<string, unknown>)
        : {},
    );
  }, [record]);

  useEffect(() => {
    if (
      !record ||
      kind !== "owner-product" ||
      provinceId ||
      !record.provinceName ||
      provinces.length === 0
    )
      return;
    const matchedProvince = provinces.find(
      (p) => p.name === String(record.provinceName),
    );
    if (matchedProvince) {
      setProvinceId(String(matchedProvince.id));
    }
  }, [record, kind, provinceId, provinces]);

  const provinceOptions = provinces.map((p) => ({
    value: String(p.id),
    label: p.name,
  }));
  const cityOptions = cities.map((c) => ({
    value: String(c.id),
    label: c.name,
  }));
  const categoryOptions = categories.map((c) => ({
    value: String(c.id),
    label: c.name,
  }));
  const selectedCategory = categories.find((c) => String(c.id) === categoryId);
  const attributePreset =
    kind === "classified" ? resolveCategoryAttributePreset(selectedCategory) : null;
  const showAgricultureDates =
    kind === "owner-product" && shouldShowAgricultureTimingFields(selectedCategory);
  const ownerOptions = (usersQuery.data ?? []).map((user) => ({
    value: String(user.id),
    label: `${`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "کاربر"}${user.phone ? ` — ${user.phone}` : ""}`,
  }));
  const mediaPreviews = useMemo(
    () =>
      mediaFiles.map((file, index) => ({
        key: `${file.name}-${index}`,
        url: URL.createObjectURL(file),
      })),
    [mediaFiles],
  );
  useEffect(() => {
    return () => {
      mediaPreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [mediaPreviews]);
  const priceHint = toPersianPriceHint(price);
  const listingLabel = kind === "classified" ? "آگهی" : "محصول";
  const resourcePath =
    kind === "classified" ? "classified-listings" : "owner-products";
  const currentPhoneResult = phoneSearchItems[phoneResultIndex];
  const formLocked = mode === "create" && !isPhoneSearched;

  const resetPhoneSearch = () => {
    setIsPhoneSearched(false);
    setPhoneSearchUser(null);
    setPhoneSearchItems([]);
    setPhoneResultIndex(0);
    setShowPhoneResults(true);
    setUserId("");
  };

  const handleOwnerPhoneSearch = async () => {
    const phone = normalizeOwnerPhone(ownerPhone.trim());
    if (!phone) {
      toast.error("لطفاً شماره تلفن را وارد کنید");
      return;
    }
    if (!/^0\d{10,12}$/.test(phone)) {
      toast.error("فرمت شماره تلفن معتبر نیست");
      return;
    }

    setPhoneSearchLoading(true);
    setShowPhoneResults(true);
    setPhoneResultIndex(0);
    try {
      const response = await adminApi.get<{
        user: OwnerPhoneSearchUser | null;
        items: OwnerPhoneSearchItem[];
      }>(`${resourcePath}/by-phone`, { phone });
      const payload = response.data;
      const items = payload?.items ?? [];
      const user = payload?.user ?? null;

      setPhoneSearchItems(items);
      setPhoneSearchUser(user);
      setIsPhoneSearched(true);
      setOwnerPhone(phone);

      if (user) {
        setUserId(String(user.id));
        setOwnerFirstName(user.firstName?.trim() || "");
        setOwnerLastName(user.lastName?.trim() || "");
        setPhone((prev) => prev.trim() || user.phone);
      } else {
        setUserId("");
        setOwnerFirstName("");
        setOwnerLastName("");
        setPhone((prev) => prev.trim() || phone);
      }

      if (items.length > 0) {
        toast.success(`${items.length.toLocaleString("fa-IR")} ${listingLabel} یافت شد`);
      }
    } catch {
      setPhoneSearchItems([]);
      setPhoneSearchUser(null);
      setIsPhoneSearched(false);
      toast.error("خطا در جستجوی شماره تلفن");
    } finally {
      setPhoneSearchLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setRejectReasonError(null);

    if (mode === "edit" && approvalStatus === "REJECTED" && approvalRejectReason.trim().length < 3) {
      setRejectReasonError("برای رد، وارد کردن دلیل (حداقل ۳ کاراکتر) الزامی است.");
      return;
    }

    if (mode === "create") {
      if (!isPhoneSearched) {
        toast.error("برای فعال شدن فرم، ابتدا شماره تلفن را جستجو کنید");
        return;
      }
      if (!userId && !ownerPhone.trim()) {
        toast.error("شماره موبایل مالک یا انتخاب کاربر موجود الزامی است");
        return;
      }
      if (!isNegotiable && !(Number(price) > 0)) {
        toast.error("وقتی قیمت توافقی نیست، قیمت باید بیشتر از صفر باشد");
        return;
      }
      const contactPhone = phone.trim() || ownerPhone.trim() || undefined;
      const body: Record<string, unknown> = {
        title: title.trim(),
        description: description.trim() || undefined,
        provinceId: Number(provinceId),
        cityId: Number(cityId),
        categoryId: Number(categoryId),
        price: !isNegotiable && price ? Number(price) : kind === "owner-product" ? 0 : undefined,
        discount: !isNegotiable && discount ? Number(discount) : undefined,
        isFixedPrice,
        isNegotiable,
        isExchangeable,
      };
      if (userId) {
        body.userId = Number(userId);
      } else {
        body.ownerPhone = ownerPhone.trim();
        if (ownerFirstName.trim()) body.ownerFirstName = ownerFirstName.trim();
        if (ownerLastName.trim()) body.ownerLastName = ownerLastName.trim();
      }
      body.sendSms = sendSms;
      if (kind === "classified") {
        body.listingType = listingType;
        body.contactPhone = contactPhone;
        body.attributes = Object.keys(attributes).length ? attributes : undefined;
      } else {
        body.phone = contactPhone;
        body.weight = weight ? Number(weight) : undefined;
        body.plantedAt = plantedAt || undefined;
        body.harvestedAt = harvestedAt || undefined;
        body.processStatus = processStatus || undefined;
      }
      if (videoPublicId.trim()) body.videoPublicId = videoPublicId.trim();
      onSave(body, mediaFiles);
      return;
    }

    if (!isNegotiable && !(Number(price) > 0)) {
      toast.error("وقتی قیمت توافقی نیست، قیمت باید بیشتر از صفر باشد");
      return;
    }

    onSave({
      userId: userId ? Number(userId) : undefined,
      title: title.trim(),
      description: description.trim() || null,
      listingType: kind === "classified" ? listingType : undefined,
      provinceId: provinceId ? Number(provinceId) : undefined,
      cityId: cityId ? Number(cityId) : undefined,
      categoryId: categoryId ? Number(categoryId) : undefined,
      price: !isNegotiable && price ? Number(price) : kind === "owner-product" ? 0 : null,
      discount: !isNegotiable && discount ? Number(discount) : null,
      isFixedPrice,
      isNegotiable,
      isExchangeable,
      attributes:
        kind === "classified" ? (Object.keys(attributes).length ? attributes : undefined) : undefined,
      contactPhone:
        kind === "classified" ? phone.trim() || undefined : undefined,
      phone: kind === "owner-product" ? phone.trim() : undefined,
      weight: kind === "owner-product" && weight ? Number(weight) : undefined,
      plantedAt: kind === "owner-product" ? plantedAt || null : undefined,
      harvestedAt: kind === "owner-product" ? harvestedAt || null : undefined,
      processStatus: kind === "owner-product" ? processStatus || null : undefined,
      videoPublicId: videoPublicId.trim() || undefined,
      approvalStatus,
      approvalRejectReason:
        approvalStatus === "REJECTED" ? approvalRejectReason.trim() : null,
    });
  };

  const moveToCover = (index: number) => {
    if (index <= 0) return;
    setMediaFiles((prev) => {
      const next = [...prev];
      const [selected] = next.splice(index, 1);
      next.unshift(selected);
      return next;
    });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {mode === "create" ? (
        <>
          <div className="relative space-y-3 rounded-xl border border-border bg-muted/20 p-3">
            <p className="text-sm font-semibold">مالک آگهی / محصول</p>
            <p className="text-xs text-muted-foreground">
              ابتدا شماره موبایل را جستجو کنید تا {listingLabel}های قبلی نمایش داده شوند؛ سپس فرم
              فعال می‌شود.
            </p>
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <AdminTextField
                  label="موبایل مالک *"
                  value={ownerPhone}
                  onChange={(value) => {
                    setOwnerPhone(value);
                    if (isPhoneSearched) resetPhoneSearch();
                  }}
                  dir="ltr"
                  placeholder="09123456789"
                />
              </div>
              <Button
                type="button"
                className="mb-0.5 shrink-0"
                disabled={phoneSearchLoading || !ownerPhone.trim()}
                onClick={() => void handleOwnerPhoneSearch()}
              >
                {phoneSearchLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : isPhoneSearched ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <Search className="size-4" />
                )}
                <span className="mr-1.5">جستجو</span>
              </Button>
            </div>

            {!isPhoneSearched ? (
              <p className="text-xs text-amber-700">
                برای فعال شدن فرم، ابتدا شماره تلفن را جستجو کنید
              </p>
            ) : null}

            {isPhoneSearched && showPhoneResults ? (
              phoneSearchItems.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
                  <User className="size-4 shrink-0" />
                  <span className="flex-1">
                    {phoneSearchUser
                      ? `هیچ ${listingLabel}ای برای این شماره ثبت نشده است`
                      : `کاربر جدید — هیچ ${listingLabel}ای برای این شماره ثبت نشده است`}
                  </span>
                  <button
                    type="button"
                    className="p-1 text-blue-500 hover:text-blue-700"
                    onClick={() => setShowPhoneResults(false)}
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : currentPhoneResult ? (
                <div className="overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                  <div className="flex items-center justify-between bg-primary px-3 py-2 text-primary-foreground">
                    <span className="text-sm font-medium">
                      {phoneSearchItems.length.toLocaleString("fa-IR")} {listingLabel} قبلی
                    </span>
                    <button
                      type="button"
                      className="rounded p-1 opacity-80 hover:opacity-100"
                      onClick={() => setShowPhoneResults(false)}
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="flex gap-3 p-3">
                    {resolveStorageUrl(currentPhoneResult.coverImage) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveStorageUrl(currentPhoneResult.coverImage)!}
                        alt=""
                        className="size-20 shrink-0 rounded-lg border object-cover bg-muted"
                      />
                    ) : (
                      <div className="flex size-20 shrink-0 items-center justify-center rounded-lg border bg-muted text-[10px] text-muted-foreground">
                        بدون تصویر
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="truncate text-sm font-semibold">
                        {currentPhoneResult.title || "بدون عنوان"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {[currentPhoneResult.provinceName, currentPhoneResult.cityName]
                          .filter(Boolean)
                          .join(" — ") || "بدون موقعیت"}
                      </p>
                      <p className="text-xs">
                        {APPROVAL_STATUS_LABELS[String(currentPhoneResult.approvalStatus ?? "")] ??
                          currentPhoneResult.approvalStatus ??
                          "—"}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2"
                          disabled={phoneSearchItems.length <= 1}
                          onClick={() =>
                            setPhoneResultIndex((prev) =>
                              prev === 0 ? phoneSearchItems.length - 1 : prev - 1,
                            )
                          }
                        >
                          <ChevronRight className="size-3.5" />
                        </Button>
                        <span className="text-[11px] text-muted-foreground">
                          {(phoneResultIndex + 1).toLocaleString("fa-IR")} /{" "}
                          {phoneSearchItems.length.toLocaleString("fa-IR")}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2"
                          disabled={phoneSearchItems.length <= 1}
                          onClick={() =>
                            setPhoneResultIndex((prev) =>
                              prev === phoneSearchItems.length - 1 ? 0 : prev + 1,
                            )
                          }
                        >
                          <ChevronLeft className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null
            ) : null}
          </div>

          <div
            className={`space-y-4 ${formLocked ? "pointer-events-none opacity-50" : ""}`}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminTextField
                label="نام (اختیاری)"
                value={ownerFirstName}
                onChange={setOwnerFirstName}
                disabled={formLocked}
              />
              <AdminTextField
                label="نام خانوادگی (اختیاری)"
                value={ownerLastName}
                onChange={setOwnerLastName}
                disabled={formLocked}
              />
            </div>
            <div
              dir="ltr"
              className="flex items-center justify-between rounded-xl border bg-background px-3 py-2"
            >
              <Label className="w-full text-right text-sm">ارسال پیامک</Label>
              <Switch
                checked={sendSms}
                onCheckedChange={setSendSms}
                disabled={formLocked}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              در صورت فعال بودن، پس از ثبت برای مالک پیامک ارسال می‌شود.
            </p>
            <AdminTextField
              label="عنوان"
              value={title}
              onChange={setTitle}
              disabled={formLocked}
            />
            <AdminTextareaField
              label="توضیحات"
              value={description}
              onChange={setDescription}
              rows={5}
              disabled={formLocked}
            />
          {attributePreset ? (
            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
              <p className="text-sm font-semibold">{attributePreset.title}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {attributePreset.fields.map((fieldConfig) => {
                  const value = attributes[fieldConfig.key];
                  return (
                    <div key={fieldConfig.key} className="space-y-2">
                      <Label>{fieldConfig.label}</Label>
                      <Input
                        type="text"
                        inputMode={fieldConfig.type === "number" ? "decimal" : undefined}
                        dir={fieldConfig.type === "number" ? "ltr" : "rtl"}
                        value={value == null ? "" : String(value)}
                        placeholder={fieldConfig.placeholder}
                        onChange={(event) => {
                          const nextRaw = event.target.value;
                          setAttributes((prev) => {
                            const next = { ...prev };
                            if (!nextRaw.trim()) delete next[fieldConfig.key];
                            else {
                              next[fieldConfig.key] =
                                fieldConfig.type === "number" ? Number(nextRaw) || nextRaw : nextRaw;
                            }
                            return next;
                          });
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
          {kind === "classified" ? (
            <AdminSelectField
              label="نوع آگهی"
              value={listingType}
              onChange={(v) => setListingType(v ?? "SALE")}
              options={LISTING_TYPE_OPTIONS}
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminSelectField
              label="استان"
              value={provinceId || null}
              onChange={(v) => {
                setProvinceId(v ?? "");
                setCityId("");
              }}
              options={provinceOptions}
            />
            <AdminSelectField
              label="شهر"
              value={cityId || null}
              onChange={(v) => setCityId(v ?? "")}
              options={cityOptions}
            />
          </div>
          <AdminSelectField
            label="دسته‌بندی"
            value={categoryId || null}
            onChange={(v) => setCategoryId(v ?? "")}
            options={categoryOptions}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              dir="ltr"
              className="flex items-center justify-between rounded-xl border px-3 py-2"
            >
              <Label className="w-full text-right text-sm">قیمت توافقی</Label>
              <Switch
                checked={isNegotiable}
                onCheckedChange={(checked) => {
                  setIsNegotiable(checked);
                  if (checked) {
                    setPrice("");
                    setDiscount("");
                  }
                }}
              />
            </div>
            {!isNegotiable ? (
              <div
                dir="ltr"
                className="flex items-center justify-between rounded-xl border px-3 py-2"
              >
                <Label className="w-full text-right text-sm">قیمت مقطوع</Label>
                <Switch
                  checked={isFixedPrice}
                  onCheckedChange={setIsFixedPrice}
                />
              </div>
            ) : null}
          </div>
          {!isNegotiable ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminTextField
                label="قیمت"
                value={price}
                onChange={setPrice}
                dir="ltr"
              />
              <AdminTextField
                label="تخفیف (%)"
                value={discount}
                onChange={setDiscount}
                dir="ltr"
              />
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              dir="ltr"
              className="flex items-center justify-between rounded-xl border px-3 py-2"
            >
              <Label className="w-full text-right text-sm">قابل معاوضه</Label>
              <Switch
                checked={isExchangeable}
                onCheckedChange={setIsExchangeable}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminTextField
              label={kind === "classified" ? "تلفن تماس" : "موبایل"}
              value={phone}
              onChange={setPhone}
              dir="ltr"
            />
          </div>
          {priceHint && !isNegotiable ? (
            <p className="text-xs text-muted-foreground">
              قیمت واقعی: {priceHint}
            </p>
          ) : null}
          {kind === "owner-product" ? (
            <div className="space-y-3">
              <AdminTextField
                label="وزن (کیلوگرم)"
                value={weight}
                onChange={setWeight}
                dir="ltr"
              />
              {showAgricultureDates ? (
                <div className="space-y-3">
                  <AdminSelectField
                    label="وضعیت برداشت"
                    value={processStatus || null}
                    onChange={(value) => {
                      const next = value ?? "";
                      setProcessStatus(next);
                      if (shouldClearHarvestedAtOnStatusChange(next)) {
                        setHarvestedAt("");
                      }
                    }}
                    options={PROCESS_STATUS_OPTIONS.map((option) => ({
                      value: option.value,
                      label:
                        option.value === "HARVESTED"
                          ? `${option.label} (آماده ارسال)`
                          : option.label,
                    }))}
                    placeholder="انتخاب وضعیت"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ProductDatePicker
                      label="تاریخ کاشت"
                      value={plantedAt}
                      onChange={setPlantedAt}
                      onClear={() => setPlantedAt("")}
                      minYearOffset={-10}
                      maxYearOffset={2}
                    />
                    {shouldShowHarvestDatePicker(processStatus) ? (
                      <ProductDatePicker
                        label="تاریخ برداشت"
                        value={harvestedAt}
                        onChange={setHarvestedAt}
                        onClear={() => setHarvestedAt("")}
                        minYearOffset={-10}
                        maxYearOffset={3}
                      />
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          <ListingVideoUploader
            channel={kind === "classified" ? "advertisement" : "products"}
            onPublicIdChange={(publicId) => setVideoPublicId(publicId ?? "")}
            disabled={isPending || formLocked}
            size="compact"
          />
          <div className="space-y-2 rounded-xl border border-border/60 bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <Images className="size-4 text-primary" />
                تصاویر (چندتایی)
              </Label>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                {mediaFiles.length.toLocaleString("fa-IR")} فایل
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              تصویر اول به‌عنوان کاور نمایش داده می‌شود.
            </p>

            <label className={`flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-4 text-sm transition hover:border-primary/50 hover:bg-primary/5 ${formLocked ? "cursor-not-allowed" : "cursor-pointer"}`}>
              <ImagePlus className="size-5 text-primary" />
              <span className="font-medium">
                {mediaFiles.length > 0
                  ? "افزودن تصاویر بیشتر"
                  : "انتخاب چند تصویر"}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={formLocked}
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  if (!files.length) return;
                  setMediaFiles((prev) => [...prev, ...files]);
                }}
              />
            </label>
            {mediaFiles.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {mediaPreviews.map((preview, index) => {
                  return (
                    <div
                      key={preview.key}
                      className={`group relative overflow-hidden rounded-lg border bg-muted/20 ${
                        index === 0
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-border"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preview.url}
                        alt=""
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        className="absolute left-1.5 top-1.5 rounded-full bg-black/65 p-1 text-white opacity-90 transition hover:bg-destructive"
                        onClick={() =>
                          setMediaFiles((prev) =>
                            prev.filter((_, i) => i !== index),
                          )
                        }
                      >
                        <X className="size-3" />
                      </button>
                      {index === 0 ? (
                        <span className="absolute right-1.5 top-1.5 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                          کاور
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-foreground shadow"
                          onClick={() => moveToCover(index)}
                        >
                          <Star className="size-2.5" />
                          کاور
                        </button>
                      )}
                      <span className="absolute right-1.5 bottom-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                        {`${(index + 1).toLocaleString("fa-IR")}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-1.5 rounded-lg bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                <Plus className="size-3.5" />
                تصاویر محصول یا آگهی را اینجا اضافه کنید
              </div>
            )}
          </div>
          </div>
        </>
      ) : (
        <>
          <AdminSelectField
            label="مالک آگهی / محصول"
            value={userId || null}
            onChange={(value) => setUserId(value ?? "")}
            options={ownerOptions}
            isLoading={usersQuery.isLoading || usersQuery.isFetching}
            onOpenChange={setOwnerPickerOpen}
            placeholder="انتخاب کاربر"
          />
          <AdminTextField label="عنوان" value={title} onChange={setTitle} />
          <AdminTextareaField
            label="توضیحات"
            value={description}
            onChange={setDescription}
            rows={6}
          />
          {attributePreset ? (
            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
              <p className="text-sm font-semibold">{attributePreset.title}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {attributePreset.fields.map((fieldConfig) => {
                  const value = attributes[fieldConfig.key];
                  return (
                    <div key={fieldConfig.key} className="space-y-2">
                      <Label>{fieldConfig.label}</Label>
                      <Input
                        type="text"
                        inputMode={fieldConfig.type === "number" ? "decimal" : undefined}
                        dir={fieldConfig.type === "number" ? "ltr" : "rtl"}
                        value={value == null ? "" : String(value)}
                        placeholder={fieldConfig.placeholder}
                        onChange={(event) => {
                          const nextRaw = event.target.value;
                          setAttributes((prev) => {
                            const next = { ...prev };
                            if (!nextRaw.trim()) delete next[fieldConfig.key];
                            else {
                              next[fieldConfig.key] =
                                fieldConfig.type === "number" ? Number(nextRaw) || nextRaw : nextRaw;
                            }
                            return next;
                          });
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
          {kind === "classified" ? (
            <AdminSelectField
              label="نوع آگهی"
              value={listingType}
              onChange={(v) => setListingType(v ?? "SALE")}
              options={LISTING_TYPE_OPTIONS}
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminSelectField
              label="استان"
              value={provinceId || null}
              onChange={(v) => {
                setProvinceId(v ?? "");
                setCityId("");
              }}
              options={provinceOptions}
            />
            <AdminSelectField
              label="شهر"
              value={cityId || null}
              onChange={(v) => setCityId(v ?? "")}
              options={cityOptions}
            />
          </div>
          <AdminSelectField
            label="دسته‌بندی"
            value={categoryId || null}
            onChange={(v) => setCategoryId(v ?? "")}
            options={categoryOptions}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              dir="ltr"
              className="flex items-center justify-between rounded-xl border px-3 py-2"
            >
              <Label className="w-full text-right text-sm">قیمت توافقی</Label>
              <Switch
                checked={isNegotiable}
                onCheckedChange={(checked) => {
                  setIsNegotiable(checked);
                  if (checked) {
                    setPrice("");
                    setDiscount("");
                  }
                }}
              />
            </div>
            {!isNegotiable ? (
              <div
                dir="ltr"
                className="flex items-center justify-between rounded-xl border px-3 py-2"
              >
                <Label className="w-full text-right text-sm">قیمت مقطوع</Label>
                <Switch
                  checked={isFixedPrice}
                  onCheckedChange={setIsFixedPrice}
                />
              </div>
            ) : null}
          </div>
          {!isNegotiable ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminTextField
                label="قیمت"
                value={price}
                onChange={setPrice}
                dir="ltr"
              />
              <AdminTextField
                label="تخفیف (%)"
                value={discount}
                onChange={setDiscount}
                dir="ltr"
              />
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              dir="ltr"
              className="flex items-center justify-between rounded-xl border px-3 py-2"
            >
              <Label className="w-full text-right text-sm">قابل معاوضه</Label>
              <Switch
                checked={isExchangeable}
                onCheckedChange={setIsExchangeable}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminTextField
              label={kind === "classified" ? "تلفن تماس" : "موبایل"}
              value={phone}
              onChange={setPhone}
              dir="ltr"
            />
          </div>
          {kind === "owner-product" ? (
            <div className="space-y-3">
              <AdminTextField
                label="وزن (کیلوگرم)"
                value={weight}
                onChange={setWeight}
                dir="ltr"
              />
              {showAgricultureDates ? (
                <div className="space-y-3">
                  <AdminSelectField
                    label="وضعیت برداشت"
                    value={processStatus || null}
                    onChange={(value) => {
                      const next = value ?? "";
                      setProcessStatus(next);
                      if (shouldClearHarvestedAtOnStatusChange(next)) {
                        setHarvestedAt("");
                      }
                    }}
                    options={PROCESS_STATUS_OPTIONS.map((option) => ({
                      value: option.value,
                      label:
                        option.value === "HARVESTED"
                          ? `${option.label} (آماده ارسال)`
                          : option.label,
                    }))}
                    placeholder="انتخاب وضعیت"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ProductDatePicker
                      label="تاریخ کاشت"
                      value={plantedAt}
                      onChange={setPlantedAt}
                      onClear={() => setPlantedAt("")}
                      minYearOffset={-10}
                      maxYearOffset={2}
                    />
                    {shouldShowHarvestDatePicker(processStatus) ? (
                      <ProductDatePicker
                        label="تاریخ برداشت"
                        value={harvestedAt}
                        onChange={setHarvestedAt}
                        onClear={() => setHarvestedAt("")}
                        minYearOffset={-10}
                        maxYearOffset={3}
                      />
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          <AdminSelectField
            label="وضعیت تأیید (ادمین)"
            value={approvalStatus}
            onChange={(v) => {
              setApprovalStatus(v ?? "PENDING");
              if (v !== "REJECTED") setRejectReasonError(null);
            }}
            options={[...APPROVAL_OPTIONS]}
          />
          {approvalStatus === "REJECTED" ? (
            <AdminTextareaField
              label="دلیل رد"
              value={approvalRejectReason}
              onChange={setApprovalRejectReason}
              rows={4}
              placeholder="دلیل رد را برای کاربر بنویسید تا بتواند اصلاح کند..."
            />
          ) : null}
          {rejectReasonError ? (
            <p className="text-xs text-destructive">{rejectReasonError}</p>
          ) : null}
          {mode === "edit" && record?.status ? (
            <p className="text-xs text-muted-foreground">
              با تأیید ادمین، آگهی/محصول به‌صورت خودکار در لیست عمومی نمایش داده می‌شود.
              {String(record.status) === "ACTIVE" ? " (وضعیت فعلی: فعال)" : " (وضعیت فعلی: غیرفعال)"}
            </p>
          ) : null}
        </>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={isPending || formLocked}
      >
        {isPending
          ? "در حال ذخیره..."
          : mode === "create"
            ? "ایجاد"
            : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
