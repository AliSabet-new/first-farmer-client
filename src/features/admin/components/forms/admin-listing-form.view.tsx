"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  ImagePlus,
  Images,
  Loader2,
  Plus,
  Search,
  Star,
  Tag,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { PersianDateTimePicker } from "@/components/persian-datetime-picker/persian-datetime-picker.view";
import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const toIsoStringOrEmpty = (value?: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
};
import {
  AdminPriceField,
  AdminSelectField,
  AdminTextareaField,
  AdminTextField,
  APPROVAL_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { digitsOnly } from "@/lib/format-currency";
import { isValidIranPhone, normalizeIranPhone, sanitizePhoneInput } from "@/lib/phone";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  resolveCategoryAttributePreset,
  resolveOwnerProductAttributePreset,
  shouldShowAgricultureTimingFields,
} from "@/features/ads/create/utils/category-attribute-presets";
import { CategoryAttributeFieldsForm } from "@/features/category/components/category-attribute-fields-form.view";
import {
  attributesAreEqual,
  findCategoryInTree,
  pruneAttributesForFields,
} from "@/features/category/category-attribute-fields.utils";
import {
  APPROVAL_STATUS_LABELS,
} from "@/features/admin/utils/admin-labels.utils";
import type { ListingType } from "@/features/ads/api/ad-detail.types";
import { ListingTypePicker } from "@/features/ads/components/listing-type-picker.view";
import { normalizeListingTypeForDisplay } from "@/features/ads/listing-type.constants";
import { toPersianDate, toPersianPriceHint } from "@/features/admin/utils/admin-format.utils";
import { AdminCityPlaceField } from "@/features/admin/components/admin-city-place-field.view";
import { ProductDatePicker } from "@/features/products/create/components/product-date-picker.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import {
  ProductWeightInput,
  weightUnitFromApi,
  weightUnitToApi,
  type WeightUnit,
} from "@/features/products/create/components/product-weight-input.view";
import { ProductCategorySheet } from "@/features/products/create/components/product-category-sheet.view";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import type { ProductCategoryNode } from "@/features/products/create/api/use-product-categories.api";
import {
  PROCESS_STATUS_OPTIONS,
  isHarvestDateRequiredForProcessStatus,
  isMapRequiredForProcessStatus,
  shouldClearHarvestedAtOnStatusChange,
  shouldShowHarvestDatePicker,
} from "@/features/products/utils/process-status";
import { HarvestWindowDaysField } from "@/features/products/components/harvest-window-days-field.view";
import {
  HARVEST_WINDOW_DAYS_MAX,
  HARVEST_WINDOW_DAYS_MIN,
  PRE_SALE_DAYS_DEFAULT,
  PRE_SALE_DAYS_MAX,
  PRE_SALE_DAYS_MIN,
  normalizeOptionalHarvestWindowDays,
  usesHarvestWindow,
} from "@/features/products/utils/product-listing-expiry";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";

const toOptionalNumber = (value: unknown): number | undefined => {
  if (value == null || value === "") return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
};

/** Listing contact phone, else owner account phone (legacy ads often only have userPhone). */
const readRecordContactPhone = (record?: Record<string, unknown> | null): string => {
  if (!record) return "";
  const raw = record.contactPhone ?? record.phone ?? record.userPhone;
  if (raw == null) return "";
  return String(raw).trim();
};

const resolveFormContactPhone = (
  phone: string,
  ownerPhone: string,
  record?: Record<string, unknown> | null,
): string | undefined => {
  const raw = phone.trim() || ownerPhone.trim() || readRecordContactPhone(record);
  if (!raw || !isValidIranPhone(raw)) return undefined;
  return normalizeIranPhone(raw);
};

const resolveCategoryPathLabel = (
  nodes: ProductCategoryNode[],
  categoryId: number,
): string | null => {
  const findPath = (
    items: ProductCategoryNode[],
    trail: ProductCategoryNode[],
  ): ProductCategoryNode[] | null => {
    for (const node of items) {
      const nextTrail = [...trail, node];
      if (node.id === categoryId) return nextTrail;
      if (node.children.length > 0) {
        const found = findPath(node.children, nextTrail);
        if (found) return found;
      }
    }
    return null;
  };

  const path = findPath(nodes, []);
  return path ? path.map((node) => node.name).join(" / ") : null;
};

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
  createdAt?: string | null;
};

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
  const [listingType, setListingType] = useState<ListingType>(
    normalizeListingTypeForDisplay(record?.listingType as string | null),
  );
  const [price, setPrice] = useState(digitsOnly(String(record?.price ?? "")));
  const [discount, setDiscount] = useState(String(record?.discount ?? ""));
  const [isFixedPrice, setIsFixedPrice] = useState(
    Boolean(record?.isFixedPrice ?? false),
  );
  const [isNegotiable, setIsNegotiable] = useState(
    Boolean(record?.isNegotiable ?? false),
  );
  const [isExchangeable, setIsExchangeable] = useState(
    Boolean(record?.isExchangeable ?? false),
  );
  const [phone, setPhone] = useState(() => readRecordContactPhone(record));
  const [provinceId, setProvinceId] = useState(
    String(record?.provinceId ?? ""),
  );
  const [cityId, setCityId] = useState(String(record?.cityId ?? ""));
  const [locationCityName, setLocationCityName] = useState(
    String(record?.cityName ?? ""),
  );
  const [locationProvinceName, setLocationProvinceName] = useState(
    String(record?.provinceName ?? ""),
  );
  const [categoryId, setCategoryId] = useState(
    String(record?.categoryId ?? ""),
  );
  const [latitude, setLatitude] = useState<number | undefined>(
    toOptionalNumber(record?.latitude),
  );
  const [longitude, setLongitude] = useState<number | undefined>(
    toOptionalNumber(record?.longitude),
  );
  const [address, setAddress] = useState(String(record?.address ?? ""));
  const [district, setDistrict] = useState(String(record?.district ?? ""));
  const [weightKg, setWeightKg] = useState<number | undefined>(
    toOptionalNumber(record?.weight),
  );
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    weightUnitFromApi((record as { weightUnit?: string | null } | undefined)?.weightUnit),
  );
  const [plantedAt, setPlantedAt] = useState(
    String(record?.plantedAt ? String(record.plantedAt).slice(0, 10) : ""),
  );
  const [harvestedAt, setHarvestedAt] = useState(
    String(record?.harvestedAt ? String(record.harvestedAt).slice(0, 10) : ""),
  );
  const [processStatus, setProcessStatus] = useState(
    String(record?.processStatus ?? ""),
  );
  const [preSaleDays, setPreSaleDays] = useState(
    Number((record as { preSaleDays?: number | null } | undefined)?.preSaleDays) ||
      PRE_SALE_DAYS_DEFAULT,
  );
  const [harvestWindowDays, setHarvestWindowDays] = useState<number | null>(
    normalizeOptionalHarvestWindowDays(
      (record as { harvestWindowDays?: number | null } | undefined)?.harvestWindowDays,
    ),
  );
  const [publishedAt, setPublishedAt] = useState(toIsoStringOrEmpty(record?.publishedAt));
  const [expiresAt, setExpiresAt] = useState(toIsoStringOrEmpty(record?.expiresAt));
  const expireNow = () => setExpiresAt(new Date().toISOString());
  const extendExpiresByDays = (days: number) => {
    const msDay = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const candidates = [
      expiresAt ? new Date(expiresAt).getTime() : NaN,
      record?.visibilityExpiresAt
        ? new Date(String(record.visibilityExpiresAt)).getTime()
        : NaN,
      publishedAt ? new Date(publishedAt).getTime() : NaN,
    ].filter((value) => Number.isFinite(value));
    const currentEnd = candidates.length > 0 ? Math.max(...candidates) : now;
    const base = Math.max(now, currentEnd);
    setExpiresAt(new Date(base + days * msDay).toISOString());
  };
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
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const hydratedRecordIdRef = useRef<string | null>(null);

  const effectiveProvinceId = provinceId;
  const { data: categoryTree = [], isLoading: categoriesLoading } = useProductCategories(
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
    const recordId = record.id != null ? String(record.id) : "";
    // Only hydrate when switching records — not on every new object reference from refetch.
    if (hydratedRecordIdRef.current === recordId && recordId !== "") return;
    hydratedRecordIdRef.current = recordId;

    setUserId(String(record.userId ?? ""));
    setTitle(String(record.title ?? ""));
    setDescription(String(record.description ?? ""));
    setApprovalStatus(String(record.approvalStatus ?? "PENDING"));
    setApprovalRejectReason(String(record.approvalRejectReason ?? ""));
    setRejectReasonError(null);
    setListingType(normalizeListingTypeForDisplay(record.listingType as string | null));
    setPrice(digitsOnly(String(record.price ?? "")));
    setDiscount(String(record.discount ?? ""));
    setIsFixedPrice(Boolean(record.isFixedPrice ?? false));
    setIsNegotiable(Boolean(record.isNegotiable ?? false));
    setIsExchangeable(Boolean(record.isExchangeable ?? false));
    setPhone(readRecordContactPhone(record));
    setProvinceId(String(record.provinceId ?? ""));
    setCityId(String(record.cityId ?? ""));
    setLocationCityName(String(record.cityName ?? ""));
    setLocationProvinceName(String(record.provinceName ?? ""));
    setCategoryId(String(record.categoryId ?? ""));
    setLatitude(toOptionalNumber(record.latitude));
    setLongitude(toOptionalNumber(record.longitude));
    setAddress(String(record.address ?? ""));
    setDistrict(String(record.district ?? ""));
    setWeightKg(toOptionalNumber(record.weight));
    setWeightUnit(weightUnitFromApi((record as { weightUnit?: string | null }).weightUnit));
    setPlantedAt(
      String(record.plantedAt ? String(record.plantedAt).slice(0, 10) : ""),
    );
    setHarvestedAt(
      String(record.harvestedAt ? String(record.harvestedAt).slice(0, 10) : ""),
    );
    setProcessStatus(String(record.processStatus ?? ""));
    setPreSaleDays(
      Number((record as { preSaleDays?: number | null }).preSaleDays) || PRE_SALE_DAYS_DEFAULT,
    );
    setHarvestWindowDays(
      normalizeOptionalHarvestWindowDays(
        (record as { harvestWindowDays?: number | null }).harvestWindowDays,
      ),
    );
    setPublishedAt(toIsoStringOrEmpty(record.publishedAt));
    setExpiresAt(toIsoStringOrEmpty(record.expiresAt));
    setAttributes(
      record.attributes && typeof record.attributes === "object"
        ? (record.attributes as Record<string, unknown>)
        : {},
    );
  }, [record]);

  // Record may arrive after first paint — backfill phone when still empty.
  useEffect(() => {
    if (mode !== "edit" || !record) return;
    const fromRecord = readRecordContactPhone(record);
    if (!fromRecord) return;
    setPhone((current) => (current.trim() ? current : fromRecord));
  }, [mode, record]);

  const selectedCategory =
    categoryId && Number(categoryId) > 0
      ? findCategoryInTree(categoryTree, Number(categoryId))
      : null;
  const categoryPathLabel = useMemo(() => {
    const id = Number(categoryId);
    if (!id || id <= 0 || categoryTree.length === 0) return null;
    return resolveCategoryPathLabel(categoryTree, id);
  }, [categoryId, categoryTree]);
  const attributePreset = useMemo(
    () =>
      kind === "owner-product"
        ? resolveOwnerProductAttributePreset(selectedCategory ?? undefined, categoryTree)
        : resolveCategoryAttributePreset(selectedCategory ?? undefined, categoryTree),
    [selectedCategory, kind, categoryTree],
  );
  const showAgricultureDates =
    kind === "owner-product" &&
    shouldShowAgricultureTimingFields(selectedCategory, categoryTree);

  useEffect(() => {
    const fields = attributePreset?.fields ?? [];
    setAttributes((prev) => {
      const next = fields.length === 0 ? {} : pruneAttributesForFields(prev, fields);
      return attributesAreEqual(prev, next) ? prev : next;
    });
  }, [categoryId, attributePreset]);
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
  const formLocked = mode === "create" && !isPhoneSearched;

  const resetPhoneSearch = () => {
    setIsPhoneSearched(false);
    setPhoneSearchUser(null);
    setPhoneSearchItems([]);
    setShowPhoneResults(true);
    setUserId("");
    // Contact phone must reset with owner search — otherwise a later search
    // keeps the previous owner's number via stale state.
    setPhone("");
    setOwnerFirstName("");
    setOwnerLastName("");
  };

  const handleOwnerPhoneSearch = async () => {
    const phone = normalizeIranPhone(ownerPhone);
    if (!phone) {
      toast.error("لطفاً شماره تلفن را وارد کنید");
      return;
    }
    if (!isValidIranPhone(phone)) {
      toast.error("فرمت شماره تلفن معتبر نیست");
      return;
    }

    setPhoneSearchLoading(true);
    setShowPhoneResults(true);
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
        // Always replace — never keep a previous search's contact phone.
        setPhone(normalizeIranPhone(user.phone) || phone);
      } else {
        setUserId("");
        setOwnerFirstName("");
        setOwnerLastName("");
        setPhone(phone);
      }

      if (items.length > 0) {
        toast.success(`${items.length.toLocaleString("fa-IR")} ${listingLabel} یافت شد`);
      }
    } catch (error) {
      setPhoneSearchItems([]);
      setPhoneSearchUser(null);
      setIsPhoneSearched(false);
      toast.error(error instanceof Error ? error.message : "خطا در جستجوی شماره تلفن");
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

    const requireClassifiedCoreFields = () => {
      if (title.trim().length < 3) {
        toast.error("عنوان باید حداقل ۳ کاراکتر باشد");
        return false;
      }
      if (!categoryId || !(Number(categoryId) > 0)) {
        toast.error("انتخاب دسته‌بندی الزامی است");
        return false;
      }
      if (description.trim().length < 10) {
        toast.error("توضیحات باید حداقل ۱۰ کاراکتر باشد");
        return false;
      }
      if (!cityId || !(Number(cityId) > 0)) {
        toast.error("انتخاب شهر الزامی است");
        return false;
      }
      if (!effectiveProvinceId || !(Number(effectiveProvinceId) > 0)) {
        toast.error("استان از روی شهر انتخاب‌شده مشخص نشد");
        return false;
      }
      const contactPhone = resolveFormContactPhone(phone, ownerPhone, record);
      if (!contactPhone) {
        toast.error("شماره تماس الزامی است");
        return false;
      }
      return true;
    };

    const requireOwnerProductCoreFields = () => {
      if (title.trim().length < 3) {
        toast.error("عنوان باید حداقل ۳ کاراکتر باشد");
        return false;
      }
      if (!categoryId || !(Number(categoryId) > 0)) {
        toast.error("انتخاب دسته‌بندی الزامی است");
        return false;
      }
      if (description.trim().length < 10) {
        toast.error("توضیحات باید حداقل ۱۰ کاراکتر باشد");
        return false;
      }
      if (!cityId || !(Number(cityId) > 0)) {
        toast.error("انتخاب شهر الزامی است");
        return false;
      }
      if (!effectiveProvinceId || !(Number(effectiveProvinceId) > 0)) {
        toast.error("استان از روی شهر انتخاب‌شده مشخص نشد");
        return false;
      }
      const contactPhone = resolveFormContactPhone(phone, ownerPhone, record);
      if (!contactPhone) {
        toast.error("شماره تماس الزامی است");
        return false;
      }
      if (!processStatus) {
        toast.error("وضعیت محصول را انتخاب کنید");
        return false;
      }
      if (!(weightKg != null && weightKg > 0)) {
        toast.error("مقدار / وزن باید بیشتر از صفر باشد");
        return false;
      }
      if (isMapRequiredForProcessStatus(processStatus) && (latitude == null || longitude == null)) {
        toast.error("موقعیت روی نقشه را انتخاب کنید");
        return false;
      }
      if (isHarvestDateRequiredForProcessStatus(processStatus) && !harvestedAt) {
        toast.error("برای وضعیت قبل از برداشت، تاریخ برداشت الزامی است");
        return false;
      }
      if (usesHarvestWindow(processStatus)) {
        if (
          harvestWindowDays == null ||
          harvestWindowDays < HARVEST_WINDOW_DAYS_MIN ||
          harvestWindowDays > HARVEST_WINDOW_DAYS_MAX
        ) {
          toast.error(
            `مدت تقریبی برداشت باید بین ${HARVEST_WINDOW_DAYS_MIN} تا ${HARVEST_WINDOW_DAYS_MAX} روز باشد`,
          );
          return false;
        }
      }
      return true;
    };

    if (mode === "create") {
      if (!isPhoneSearched) {
        toast.error("برای فعال شدن فرم، ابتدا شماره تلفن را جستجو کنید");
        return;
      }
      if (!userId && !normalizeIranPhone(ownerPhone)) {
        toast.error("شماره موبایل مالک یا انتخاب کاربر موجود الزامی است");
        return;
      }
      if (kind === "classified" && !requireClassifiedCoreFields()) {
        return;
      }
      if (kind === "owner-product" && !requireOwnerProductCoreFields()) {
        return;
      }
      if (!isNegotiable && !(Number(price) > 0)) {
        toast.error("وقتی قیمت توافقی نیست، قیمت باید بیشتر از صفر باشد");
        return;
      }
      const contactPhone = resolveFormContactPhone(phone, ownerPhone, record);
      const body: Record<string, unknown> = {
        title: title.trim(),
        description: description.trim() || undefined,
        provinceId: Number(effectiveProvinceId),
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
        body.ownerPhone = normalizeIranPhone(ownerPhone);
        if (ownerFirstName.trim()) body.ownerFirstName = ownerFirstName.trim();
        if (ownerLastName.trim()) body.ownerLastName = ownerLastName.trim();
      }
      body.sendSms = sendSms;
      if (kind === "classified") {
        body.listingType = listingType;
        body.contactPhone = contactPhone;
        body.attributes = Object.keys(attributes).length ? attributes : undefined;
        body.latitude = latitude;
        body.longitude = longitude;
        if (address.trim()) body.address = address.trim();
        if (district.trim()) body.district = district.trim();
      } else {
        body.phone = contactPhone;
        body.weight = weightKg;
        body.weightUnit = weightUnitToApi(weightUnit);
        body.plantedAt = plantedAt || undefined;
        body.harvestedAt = harvestedAt || undefined;
        body.processStatus = processStatus || undefined;
        if (processStatus === "PRE_SALE") {
          body.preSaleDays = preSaleDays || PRE_SALE_DAYS_DEFAULT;
        }
        body.harvestWindowDays = usesHarvestWindow(processStatus) ? harvestWindowDays : null;
        body.attributes = Object.keys(attributes).length ? attributes : undefined;
        body.latitude = latitude;
        body.longitude = longitude;
        if (address.trim()) body.address = address.trim();
        if (district.trim()) body.district = district.trim();
      }
      if (videoPublicId.trim()) body.videoPublicId = videoPublicId.trim();
      if (publishedAt) body.publishedAt = publishedAt;
      body.expiresAt = expiresAt || null;
      onSave(body, mediaFiles);
      return;
    }

    if (kind === "classified" && !requireClassifiedCoreFields()) {
      return;
    }
    if (kind === "owner-product" && !requireOwnerProductCoreFields()) {
      return;
    }

    if (!isNegotiable && !(Number(price) > 0)) {
      toast.error("وقتی قیمت توافقی نیست، قیمت باید بیشتر از صفر باشد");
      return;
    }

    onSave({
      userId: userId ? Number(userId) : undefined,
      title: title.trim(),
      description: description.trim(),
      listingType: kind === "classified" ? listingType : undefined,
      provinceId: effectiveProvinceId ? Number(effectiveProvinceId) : undefined,
      cityId: cityId ? Number(cityId) : undefined,
      categoryId: categoryId ? Number(categoryId) : undefined,
      price: !isNegotiable && price ? Number(price) : kind === "owner-product" ? 0 : null,
      discount: !isNegotiable && discount ? Number(discount) : null,
      isFixedPrice,
      isNegotiable,
      isExchangeable,
      publishedAt: publishedAt || undefined,
      expiresAt: expiresAt || null,
      attributes: Object.keys(attributes).length ? attributes : undefined,
      contactPhone:
        kind === "classified" ? resolveFormContactPhone(phone, ownerPhone, record) : undefined,
      phone:
        kind === "owner-product" ? resolveFormContactPhone(phone, ownerPhone, record) : undefined,
      latitude: latitude,
      longitude: longitude,
      address: address.trim() || undefined,
      district: district.trim() || undefined,
      weight: kind === "owner-product" ? weightKg : undefined,
      weightUnit: kind === "owner-product" ? weightUnitToApi(weightUnit) : undefined,
      plantedAt: kind === "owner-product" ? plantedAt || null : undefined,
      harvestedAt: kind === "owner-product" ? harvestedAt || null : undefined,
      processStatus: kind === "owner-product" ? processStatus || null : undefined,
      preSaleDays:
        kind === "owner-product" && processStatus === "PRE_SALE"
          ? preSaleDays || PRE_SALE_DAYS_DEFAULT
          : undefined,
      harvestWindowDays:
        kind === "owner-product"
          ? usesHarvestWindow(processStatus)
            ? harvestWindowDays
            : null
          : undefined,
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
                    setOwnerPhone(sanitizePhoneInput(value));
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
              ) : phoneSearchItems.length > 0 ? (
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
                  <div className="max-h-72 space-y-2 overflow-y-auto p-3">
                    {phoneSearchItems.map((item) => {
                      const coverSrc = resolveStorageUrl(item.coverImage);
                      return (
                        <div
                          key={item.id}
                          className="flex gap-3 rounded-lg border border-border/80 bg-muted/10 p-2"
                        >
                          {coverSrc ? (
                            <div className="relative size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
                              <Image
                                src={coverSrc}
                                alt=""
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex size-16 shrink-0 items-center justify-center rounded-md border bg-muted text-[10px] text-muted-foreground">
                              بدون تصویر
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="truncate text-sm font-semibold">
                              {item.title || "بدون عنوان"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {[item.provinceName, item.cityName].filter(Boolean).join(" — ") ||
                                "بدون موقعیت"}
                            </p>
                            <p className="text-xs">
                              {APPROVAL_STATUS_LABELS[String(item.approvalStatus ?? "")] ??
                                item.approvalStatus ??
                                "—"}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              تاریخ ایجاد: {toPersianDate(item.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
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
              فقط بار اول پیامک می‌رود. اگر زمان انتشار در آینده باشد، پیامک زمان‌بندی‌شده ارسال
              می‌شود. ویرایش بعدی فقط اعلان داخل اپ است.
            </p>
            <div className={`space-y-1 ${formLocked ? "pointer-events-none opacity-50" : ""}`}>
              <PersianDateTimePicker
                label="زمان نمایش"
                value={publishedAt || null}
                onChange={setPublishedAt}
                onClear={() => setPublishedAt("")}
                disabled={formLocked}
                minuteStep={1}
              />
              <p className="text-xs text-muted-foreground">
                شروع نمایش در سایت. خالی = فوری. با زمان آینده تا آن لحظه دیده نمی‌شود.
              </p>
            </div>
            <AdminTextField
              label="عنوان"
              value={title}
              onChange={setTitle}
              disabled={formLocked}
            />
            <div className={formLocked ? "pointer-events-none opacity-50" : ""}>
              <Label className="mb-2 block text-sm font-medium">دسته‌بندی *</Label>
              <MobileSearchPickerRow
                label="دسته‌بندی"
                value={categoryPathLabel}
                placeholder="انتخاب دسته‌بندی"
                icon={<Tag className="h-5 w-5" />}
                isLoading={categoriesLoading}
                disabled={formLocked}
                onClick={() => setCategorySheetOpen(true)}
              />
            </div>
            <AdminTextareaField
              label="توضیحات *"
              value={description}
              onChange={setDescription}
              rows={5}
              disabled={formLocked}
            />
          {attributePreset ? (
            <CategoryAttributeFieldsForm
              title={attributePreset.title}
              fields={attributePreset.fields}
              values={attributes}
              disabled={formLocked}
              onChange={setAttributes}
            />
          ) : null}
          {kind === "classified" ? (
            <ListingTypePicker
              value={listingType}
              onChange={setListingType}
              disabled={formLocked}
            />
          ) : null}
          {kind === "owner-product" ? (
            <div className="space-y-3">
              <AdminSelectField
                label="وضعیت محصول *"
                value={processStatus || null}
                onChange={(value) => {
                  const next = value ?? "";
                  setProcessStatus(next);
                  if (shouldClearHarvestedAtOnStatusChange(next)) {
                    setHarvestedAt("");
                  }
                  if (!usesHarvestWindow(next)) {
                    setHarvestWindowDays(null);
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
              {processStatus === "PRE_SALE" ? (
                <div className="space-y-2">
                  <Label htmlFor="pre-sale-days">مدت زمان پیش‌فروش (روز)</Label>
                  <Input
                    id="pre-sale-days"
                    type="number"
                    min={PRE_SALE_DAYS_MIN}
                    max={PRE_SALE_DAYS_MAX}
                    value={preSaleDays}
                    disabled={formLocked}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      setPreSaleDays(
                        Number.isFinite(next) ? next : PRE_SALE_DAYS_DEFAULT,
                      );
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    مدت زمانی را مشخص کنید که محصول با وضعیت پیش‌فروش نمایش داده شود. حداکثر {PRE_SALE_DAYS_MAX.toLocaleString("fa-IR")} روز. پس از پایان، موجودی و قیمت استعلام می‌شود.
                  </p>
                </div>
              ) : null}
              <HarvestWindowDaysField
                status={processStatus}
                value={harvestWindowDays}
                disabled={formLocked}
                onChange={setHarvestWindowDays}
              />
              {isMapRequiredForProcessStatus(processStatus) ? (
                <p className="text-xs text-amber-700">
                  موقعیت زمین یا باغ محل تولید محصول را روی نقشه مشخص کنید.
                </p>
              ) : null}
              {shouldShowHarvestDatePicker(processStatus) ? (
                <ProductDatePicker
                  label={
                    isHarvestDateRequiredForProcessStatus(processStatus)
                      ? "زمان تقریبی تا شروع برداشت *"
                      : "زمان برداشت محصول"
                  }
                  value={harvestedAt}
                  onChange={setHarvestedAt}
                  onClear={() => setHarvestedAt("")}
                  minYearOffset={-10}
                  maxYearOffset={3}
                />
              ) : null}
              {showAgricultureDates ? (
                <ProductDatePicker
                  label="تاریخ کاشت"
                  value={plantedAt}
                  onChange={setPlantedAt}
                  onClear={() => setPlantedAt("")}
                  minYearOffset={-10}
                  maxYearOffset={2}
                />
              ) : null}
            </div>
          ) : null}
          <AdminCityPlaceField
            label="شهر *"
            required
            disabled={formLocked}
            cityId={cityId ? Number(cityId) : null}
            provinceId={effectiveProvinceId ? Number(effectiveProvinceId) : null}
            cityName={locationCityName || null}
            provinceName={locationProvinceName || null}
            onChange={(next) => {
              setCityId(next.cityId != null ? String(next.cityId) : "");
              setProvinceId(next.provinceId != null ? String(next.provinceId) : "");
              setLocationCityName(next.cityName ?? "");
              setLocationProvinceName(next.provinceName ?? "");
            }}
          />
          <div className="space-y-3 rounded-xl border border-border/60 bg-card p-3">
              <ProductMapPicker
                markerLabel={kind === "classified" ? "آگهی" : "محصول"}
                required={
                  kind === "owner-product" && isMapRequiredForProcessStatus(processStatus)
                }
                latitude={latitude}
                longitude={longitude}
                disabled={isPending || formLocked}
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
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminTextField
                  label="آدرس"
                  value={address}
                  onChange={setAddress}
                  disabled={formLocked}
                />
                <AdminTextField
                  label="محله"
                  value={district}
                  onChange={setDistrict}
                  disabled={formLocked}
                />
              </div>
            </div>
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
              <AdminPriceField
                label="قیمت"
                value={price}
                onChange={setPrice}
                hint={priceHint ? `قیمت واقعی: ${priceHint}` : null}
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
              label={kind === "classified" ? "تلفن تماس *" : "شماره تماس *"}
              value={phone}
              onChange={(value) => setPhone(sanitizePhoneInput(value))}
              dir="ltr"
            />
          </div>
          {kind === "owner-product" ? (
            <div className="space-y-2">
              <Label className="text-sm font-medium">مقدار / وزن *</Label>
              <ProductWeightInput
                value={weightKg}
                unit={weightUnit}
                disabled={isPending || formLocked}
                onUnitChange={(nextUnit) =>
                  setWeightUnit(nextUnit as WeightUnit)
                }
                onValueChange={setWeightKg}
                hint="مقدار قابل عرضه محصول"
              />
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
                      <div className="relative h-24 w-full">
                        <Image
                          src={preview.url}
                          alt=""
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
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
          <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3">
            <p className="text-sm font-semibold text-amber-950">پایان نمایش (مهلت)</p>
            <PersianDateTimePicker
              label="پایان نمایش"
              value={expiresAt || null}
              onChange={setExpiresAt}
              onClear={() => setExpiresAt("")}
              disabled={formLocked}
              minuteStep={1}
            />
            <p className="text-xs text-amber-900/80">
              خالی = مهلت پیش‌فرض تنظیمات پلتفرم. پر کردن این فیلد نشان قرمز «منقضی» را کنترل می‌کند.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={formLocked}
                onClick={expireNow}
              >
                منقضی کن الان
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={formLocked}
                onClick={() => extendExpiresByDays(30)}
              >
                تمدید ۳۰ روز
              </Button>
            </div>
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
          <div>
            <Label className="mb-2 block text-sm font-medium">دسته‌بندی *</Label>
            <MobileSearchPickerRow
              label="دسته‌بندی"
              value={categoryPathLabel}
              placeholder="انتخاب دسته‌بندی"
              icon={<Tag className="h-5 w-5" />}
              isLoading={categoriesLoading}
              onClick={() => setCategorySheetOpen(true)}
            />
          </div>
          <AdminTextareaField
            label="توضیحات *"
            value={description}
            onChange={setDescription}
            rows={6}
          />
          {attributePreset ? (
            <CategoryAttributeFieldsForm
              title={attributePreset.title}
              fields={attributePreset.fields}
              values={attributes}
              disabled={formLocked}
              onChange={setAttributes}
            />
          ) : null}
          {kind === "classified" ? (
            <ListingTypePicker
              value={listingType}
              onChange={setListingType}
              disabled={formLocked}
            />
          ) : null}
          {kind === "owner-product" ? (
            <div className="space-y-3">
              <AdminSelectField
                label="وضعیت محصول *"
                value={processStatus || null}
                onChange={(value) => {
                  const next = value ?? "";
                  setProcessStatus(next);
                  if (shouldClearHarvestedAtOnStatusChange(next)) {
                    setHarvestedAt("");
                  }
                  if (!usesHarvestWindow(next)) {
                    setHarvestWindowDays(null);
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
              {processStatus === "PRE_SALE" ? (
                <div className="space-y-2">
                  <Label htmlFor="pre-sale-days">مدت زمان پیش‌فروش (روز)</Label>
                  <Input
                    id="pre-sale-days"
                    type="number"
                    min={PRE_SALE_DAYS_MIN}
                    max={PRE_SALE_DAYS_MAX}
                    value={preSaleDays}
                    disabled={formLocked}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      setPreSaleDays(
                        Number.isFinite(next) ? next : PRE_SALE_DAYS_DEFAULT,
                      );
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    مدت زمانی را مشخص کنید که محصول با وضعیت پیش‌فروش نمایش داده شود. حداکثر {PRE_SALE_DAYS_MAX.toLocaleString("fa-IR")} روز. پس از پایان، موجودی و قیمت استعلام می‌شود.
                  </p>
                </div>
              ) : null}
              <HarvestWindowDaysField
                status={processStatus}
                value={harvestWindowDays}
                disabled={formLocked}
                onChange={setHarvestWindowDays}
              />
              {isMapRequiredForProcessStatus(processStatus) ? (
                <p className="text-xs text-amber-700">
                  موقعیت زمین یا باغ محل تولید محصول را روی نقشه مشخص کنید.
                </p>
              ) : null}
              {shouldShowHarvestDatePicker(processStatus) ? (
                <ProductDatePicker
                  label={
                    isHarvestDateRequiredForProcessStatus(processStatus)
                      ? "زمان تقریبی تا شروع برداشت *"
                      : "زمان برداشت محصول"
                  }
                  value={harvestedAt}
                  onChange={setHarvestedAt}
                  onClear={() => setHarvestedAt("")}
                  minYearOffset={-10}
                  maxYearOffset={3}
                />
              ) : null}
              {showAgricultureDates ? (
                <ProductDatePicker
                  label="تاریخ کاشت"
                  value={plantedAt}
                  onChange={setPlantedAt}
                  onClear={() => setPlantedAt("")}
                  minYearOffset={-10}
                  maxYearOffset={2}
                />
              ) : null}
            </div>
          ) : null}
          <AdminCityPlaceField
            label="شهر *"
            required
            cityId={cityId ? Number(cityId) : null}
            provinceId={effectiveProvinceId ? Number(effectiveProvinceId) : null}
            cityName={locationCityName || null}
            provinceName={locationProvinceName || null}
            onChange={(next) => {
              setCityId(next.cityId != null ? String(next.cityId) : "");
              setProvinceId(next.provinceId != null ? String(next.provinceId) : "");
              setLocationCityName(next.cityName ?? "");
              setLocationProvinceName(next.provinceName ?? "");
            }}
          />
          <div className="space-y-3 rounded-xl border border-border/60 bg-card p-3">
            <ProductMapPicker
              markerLabel={kind === "classified" ? "آگهی" : "محصول"}
              required={
                kind === "owner-product" && isMapRequiredForProcessStatus(processStatus)
              }
              latitude={latitude}
              longitude={longitude}
              disabled={isPending}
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
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminTextField label="آدرس" value={address} onChange={setAddress} />
              <AdminTextField label="محله" value={district} onChange={setDistrict} />
            </div>
          </div>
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
              <AdminPriceField
                label="قیمت"
                value={price}
                onChange={setPrice}
                hint={priceHint ? `قیمت واقعی: ${priceHint}` : null}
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
              label={kind === "classified" ? "تلفن تماس *" : "شماره تماس *"}
              value={phone}
              onChange={(value) => setPhone(sanitizePhoneInput(value))}
              dir="ltr"
            />
          </div>
          {kind === "owner-product" ? (
            <div className="space-y-2">
              <Label className="text-sm font-medium">مقدار / وزن *</Label>
              <ProductWeightInput
                value={weightKg}
                unit={weightUnit}
                disabled={isPending || formLocked}
                onUnitChange={(nextUnit) =>
                  setWeightUnit(nextUnit as WeightUnit)
                }
                onValueChange={setWeightKg}
                hint="مقدار قابل عرضه محصول"
              />
            </div>
          ) : null}
          <div className="space-y-1">
            <PersianDateTimePicker
              label="زمان نمایش"
              value={publishedAt || null}
              onChange={setPublishedAt}
              onClear={() => setPublishedAt("")}
              minuteStep={1}
            />
            <p className="text-xs text-muted-foreground">
              شروع نمایش در سایت. با زمان آینده حتی پس از تأیید تا آن لحظه دیده نمی‌شود.
            </p>
          </div>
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
              با تأیید ادمین، آگهی/محصول در زمان انتشار (یا فوری) در لیست عمومی نمایش داده می‌شود.
              {String(record.status) === "ACTIVE" ? " (وضعیت فعلی: فعال)" : " (وضعیت فعلی: غیرفعال)"}
            </p>
          ) : null}
          <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3">
            <p className="text-sm font-semibold text-amber-950">پایان نمایش (مهلت)</p>
            <PersianDateTimePicker
              label="پایان نمایش"
              value={expiresAt || null}
              onChange={setExpiresAt}
              onClear={() => setExpiresAt("")}
              minuteStep={1}
            />
            <p className="text-xs text-amber-900/80">
              خالی = مهلت پیش‌فرض تنظیمات پلتفرم. پر کردن این فیلد نشان قرمز «منقضی» را کنترل می‌کند.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={expireNow}>
                منقضی کن الان
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => extendExpiresByDays(30)}
              >
                تمدید ۳۰ روز
              </Button>
            </div>
          </div>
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

      <ProductCategorySheet
        open={categorySheetOpen}
        onOpenChange={setCategorySheetOpen}
        categories={categoryTree}
        value={categoryId && Number(categoryId) > 0 ? Number(categoryId) : null}
        loading={categoriesLoading}
        openToBrowse
        onChange={(nextCategoryId) => {
          setCategoryId(String(nextCategoryId));
        }}
      />
    </form>
  );
};
