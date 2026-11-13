"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { BadgeCheck, Building2, Loader2, PackagePlus, Power, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
import { SearchMultiSelect } from "@/components/search-multi-select";
import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import {
  useProductCategories,
  type ProductCategoryNode,
} from "@/features/products/create/api/use-product-categories.api";
import {
  EQUIPMENT_ACTIVITY_CATEGORIES,
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  EQUIPMENT_SUPPLIER_ROLE_GROUPS,
  EQUIPMENT_SUPPLIER_ROLE_LABELS,
  INPUTS_ACTIVITY_CATEGORIES,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  INPUTS_SUPPLIER_ROLE_GROUPS,
  INPUTS_SUPPLIER_ROLE_LABELS,
  PRODUCT_ACTIVITY_CATEGORIES,
  PRODUCT_ACTIVITY_CATEGORY_LABELS,
  PRODUCT_SUPPLIER_ROLE_GROUPS,
  PRODUCT_SUPPLIER_ROLE_LABELS,
  SUPPLIER_APPLY_SPECIALTY_BRAND_COPY,
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_COOPERATION_TYPES,
  SUPPLIER_PAYMENT_TERM_LABELS,
  SUPPLIER_PAYMENT_TERMS,
  labelSupplierRole,
} from "@/features/suppliers/apply/supplier-apply.constants";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { apiForm } from "@/lib/api-client";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminSelectField, AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
} from "@/features/admin/utils/admin-format.utils";
import { adminMembershipNewPath } from "@/features/admin/utils/admin-membership-kind";
import {
  adminSupplierCatalogAddLabel,
  adminSupplierListingNewHref,
} from "@/features/businesses/api/listing-owner-path";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { isValidIranPhone, normalizeIranPhone, sanitizePhoneInput } from "@/lib/phone";
import { cn } from "@/lib/utils";

type GoodsKind = "PRODUCT" | "INPUTS" | "EQUIPMENT";

type BusinessStack = {
  kind: GoodsKind;
  name: string;
  status: string;
};

type AdminBusinessRow = {
  id: number;
  slug: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | string;
  statusReason?: string | null;
  name: string;
  description?: string | null;
  contactPhone?: string | null;
  supportPhone?: string | null;
  whatsappPhone?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  address?: string | null;
  updatedAt?: string;
  trustLevel?: number | null;
  ownerUserId?: number | null;
  ownerPhone?: string | null;
  ownerName?: string | null;
  claimPhone?: string | null;
  kind?: GoodsKind | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageExport?: boolean;
  coverageNotes?: string | null;
  yearsOfExperience?: number | null;
  roles?: string[];
  activityCategories?: string[];
  cooperationTypes?: string[];
  paymentTerms?: string[];
  interestTags?: string[];
  logoPath?: string | null;
  coverPath?: string | null;
  gallery?: Array<{ path: string; url: string }>;
  videoPublicId?: string | null;
  video?: {
    publicId: string;
    title?: string | null;
    status?: string;
    playerUrl?: string | null;
    hlsUrl?: string | null;
    mp4Url?: string | null;
    thumbnailUrl?: string | null;
    durationSec?: number | null;
  } | null;
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
  };
  kinds?: string[];
  listingMode?: "INQUIRY" | "BUY_LINK" | null;
  stacks?: BusinessStack[];
  product?: { name: string; status: string } | null;
  inputs?: { name: string; status: string } | null;
  equipment?: { name: string; status: string } | null;
};

const STATUS_OPTIONS = [
  { value: "", label: "همه وضعیت‌ها" },
  { value: "ACTIVE", label: "فعال" },
  { value: "SUSPENDED", label: "غیرفعال (ادمین)" },
  { value: "INACTIVE", label: "غیرفعال" },
];

const KIND_LABELS: Record<GoodsKind, string> = {
  PRODUCT: "محصول",
  INPUTS: "نهاده",
  EQUIPMENT: "تجهیزات",
};

const OwnerClaimSection = ({
  businessId,
  pendingPhone,
  disabled,
  onConnected,
}: {
  businessId: number;
  pendingPhone?: string | null;
  disabled?: boolean;
  onConnected: () => Promise<void>;
}) => {
  const [phone, setPhone] = useState(pendingPhone ?? "");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(Boolean(pendingPhone));

  useEffect(() => {
    setPhone(pendingPhone ?? "");
    setSent(Boolean(pendingPhone));
    setCode("");
  }, [businessId, pendingPhone]);

  const sendMutation = useMutation({
    mutationFn: async () => {
      const normalized = normalizeIranPhone(phone);
      if (!isValidIranPhone(normalized)) throw new Error("شماره موبایل معتبر نیست");
      return adminApi.post<{ sent: boolean }, { phone: string }>(
        `businesses/${businessId}/owner-claim`,
        { phone: normalized },
      );
    },
    onSuccess: () => {
      setSent(true);
      toast.success("کد در گفتگوی پشتیبانی ارسال شد");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const normalized = normalizeIranPhone(phone);
      return adminApi.post<AdminBusinessRow, { phone: string; otpCode: string }>(
        `businesses/${businessId}/owner-claim/verify`,
        { phone: normalized, otpCode: code.trim() },
      );
    },
    onSuccess: async () => {
      toast.success("شماره به این تأمین‌کننده وصل شد");
      setCode("");
      setSent(false);
      await onConnected();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4">
      <div>
        <p className="text-[13px] font-semibold">اتصال به شماره</p>
        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
          کد داخل گفتگوی پشتیبانی همان شماره می‌رود، نه پیامک. اگر این شماره از قبل کسب‌وکار دارد، این فروشگاه هم به همان حساب وصل می‌شود.
        </p>
      </div>
      <AdminTextField
        label="موبایل مالک"
        value={phone}
        onChange={(value) => {
          setPhone(sanitizePhoneInput(value));
          setSent(false);
        }}
        dir="ltr"
        placeholder="09123456789"
      />
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={disabled || sendMutation.isPending || !phone.trim()}
        onClick={() => sendMutation.mutate()}
      >
        {sendMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
        ارسال کد
      </Button>
      {sent ? (
        <>
          <AdminTextField
            label="کد تأیید"
            value={code}
            onChange={setCode}
            dir="ltr"
            placeholder="کد گفتگو"
          />
          <Button
            type="button"
            className="w-full"
            disabled={disabled || verifyMutation.isPending || code.trim().length < 4}
            onClick={() => verifyMutation.mutate()}
          >
            {verifyMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            تأیید و اتصال
          </Button>
        </>
      ) : null}
    </section>
  );
};

const COVERAGE_NATIONWIDE = "__nationwide__";
const COVERAGE_EXPORT = "__export__";

const collectLeafCategories = (nodes: ProductCategoryNode[]): ProductCategoryNode[] => {
  const leaves: ProductCategoryNode[] = [];
  const walk = (list: ProductCategoryNode[]) => {
    for (const node of list) {
      if (!node.children?.length) {
        leaves.push(node);
        continue;
      }
      walk(node.children);
    }
  };
  walk(nodes);
  return leaves;
};

const toFiniteCoord = (value: number | string | null | undefined) => {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toListingVideo = (video: AdminBusinessRow["video"]): ListingVideo | null => {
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

const galleryFromDetail = (detail: AdminBusinessRow): GalleryItem[] =>
  (detail.gallery ?? []).map((item) => {
    const stored = (item.path || "").replace(/^\/+/, "");
    return {
      source: "existing" as const,
      path: stored,
      url: resolveStorageUrl(item.url || stored) ?? `/${stored}`,
    };
  });

const PlatformBusinessEditSection = ({
  detail,
  disabled,
  onSaved,
}: {
  detail: AdminBusinessRow;
  disabled?: boolean;
  onSaved: () => Promise<void>;
}) => {
  const kind = detail.kind ?? null;
  const [name, setName] = useState(detail.name ?? "");
  const [description, setDescription] = useState(detail.description ?? "");
  const [supportPhone, setSupportPhone] = useState(detail.supportPhone ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(detail.websiteUrl ?? "");
  const [instagramUrl, setInstagramUrl] = useState(detail.instagramUrl ?? "");
  const [telegramUrl, setTelegramUrl] = useState(detail.telegramUrl ?? "");
  const [whatsappPhone, setWhatsappPhone] = useState(detail.whatsappPhone ?? "");
  const [address, setAddress] = useState(detail.address ?? "");
  const [provinceId, setProvinceId] = useState<number | null>(detail.provinceId ?? null);
  const [cityId, setCityId] = useState<number | null>(detail.cityId ?? null);
  const [latitude, setLatitude] = useState<number | null>(toFiniteCoord(detail.latitude));
  const [longitude, setLongitude] = useState<number | null>(toFiniteCoord(detail.longitude));
  const [roles, setRoles] = useState<string[]>(detail.roles ?? []);
  const [activityCategories, setActivityCategories] = useState<string[]>(detail.activityCategories ?? []);
  const [cooperationTypes, setCooperationTypes] = useState<string[]>(detail.cooperationTypes ?? []);
  const [paymentTerms, setPaymentTerms] = useState<string[]>(detail.paymentTerms ?? []);
  const [interestTags, setInterestTags] = useState<string[]>(detail.interestTags ?? []);
  const [specialtyProduct, setSpecialtyProduct] = useState(detail.interestTags?.[0] ?? "");
  const [years, setYears] = useState(detail.yearsOfExperience != null ? String(detail.yearsOfExperience) : "");
  const [coverageNationwide, setCoverageNationwide] = useState(Boolean(detail.coverageNationwide));
  const [coverageExport, setCoverageExport] = useState(Boolean(detail.coverageExport));
  const [coverageProvinceIds, setCoverageProvinceIds] = useState<number[]>(detail.coverageProvinceIds ?? []);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [existingCoverUrl, setExistingCoverUrl] = useState<string | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => galleryFromDetail(detail));
  const [videoPublicId, setVideoPublicId] = useState<string | null>(detail.videoPublicId ?? null);
  const [initialVideo, setInitialVideo] = useState<ListingVideo | null>(() => toListingVideo(detail.video));
  const [videoBusy, setVideoBusy] = useState(false);

  useEffect(() => {
    setName(detail.name ?? "");
    setDescription(detail.description ?? "");
    setSupportPhone(detail.supportPhone ?? "");
    setWebsiteUrl(detail.websiteUrl ?? "");
    setInstagramUrl(detail.instagramUrl ?? "");
    setTelegramUrl(detail.telegramUrl ?? "");
    setWhatsappPhone(detail.whatsappPhone ?? "");
    setAddress(detail.address ?? "");
    setProvinceId(detail.provinceId ?? null);
    setCityId(detail.cityId ?? null);
    setLatitude(toFiniteCoord(detail.latitude));
    setLongitude(toFiniteCoord(detail.longitude));
    setRoles(detail.roles ?? []);
    setActivityCategories(detail.activityCategories ?? []);
    setCooperationTypes(detail.cooperationTypes ?? []);
    setPaymentTerms(detail.paymentTerms ?? []);
    setInterestTags(detail.interestTags ?? []);
    setSpecialtyProduct(detail.interestTags?.[0] ?? "");
    setYears(detail.yearsOfExperience != null ? String(detail.yearsOfExperience) : "");
    setCoverageNationwide(Boolean(detail.coverageNationwide));
    setCoverageExport(Boolean(detail.coverageExport));
    setCoverageProvinceIds(detail.coverageProvinceIds ?? []);
    setLogoFile(null);
    setExistingLogoUrl(resolveStorageUrl(detail.media?.logoUrl || detail.logoPath) || null);
    setCoverFile(null);
    setExistingCoverUrl(resolveStorageUrl(detail.media?.coverUrl || detail.coverPath) || null);
    setGalleryItems(galleryFromDetail(detail));
    setVideoPublicId(detail.videoPublicId ?? null);
    setInitialVideo(toListingVideo(detail.video));
  }, [detail.id, detail.updatedAt]);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId);
  const { data: productCategoryTree = [], isLoading: productCategoriesLoading } = useProductCategories(
    "OWNER_PRODUCT",
    { enabled: kind === "PRODUCT" },
  );

  const roleGroups = useMemo(() => {
    const groups =
      kind === "INPUTS"
        ? INPUTS_SUPPLIER_ROLE_GROUPS
        : kind === "EQUIPMENT"
          ? EQUIPMENT_SUPPLIER_ROLE_GROUPS
          : PRODUCT_SUPPLIER_ROLE_GROUPS;
    const labels =
      kind === "INPUTS"
        ? INPUTS_SUPPLIER_ROLE_LABELS
        : kind === "EQUIPMENT"
          ? EQUIPMENT_SUPPLIER_ROLE_LABELS
          : PRODUCT_SUPPLIER_ROLE_LABELS;
    return groups.map((group) => ({
      title: group.title,
      options: group.roles.map((role) => ({
        id: role,
        label: labels[role as keyof typeof labels],
      })),
    }));
  }, [kind]);

  const activityCategoryOptions = useMemo(() => {
    if (kind === "INPUTS") {
      return INPUTS_ACTIVITY_CATEGORIES.map((id) => ({
        id,
        label: INPUTS_ACTIVITY_CATEGORY_LABELS[id],
      }));
    }
    if (kind === "EQUIPMENT") {
      return EQUIPMENT_ACTIVITY_CATEGORIES.map((id) => ({
        id,
        label: EQUIPMENT_ACTIVITY_CATEGORY_LABELS[id],
      }));
    }
    const fixed = PRODUCT_ACTIVITY_CATEGORIES.map((id) => ({
      id,
      label: PRODUCT_ACTIVITY_CATEGORY_LABELS[id],
    }));
    const fixedIds = new Set<string>(fixed.map((item) => item.id));
    return [
      ...fixed,
      ...productCategoryTree
        .filter((category) => !fixedIds.has(category.slug))
        .map((category) => ({ id: category.slug, label: category.name })),
    ];
  }, [kind, productCategoryTree]);

  const productOptions = useMemo(
    () =>
      collectLeafCategories(productCategoryTree).map((category) => ({
        id: category.slug,
        label: category.name,
      })),
    [productCategoryTree],
  );

  const coverageOptions = useMemo(
    () => [
      { id: COVERAGE_NATIONWIDE, label: "سراسر ایران" },
      { id: COVERAGE_EXPORT, label: "صادرات" },
      ...provinces.map((province) => ({ id: String(province.id), label: province.name })),
    ],
    [provinces],
  );

  const coverageValue = useMemo(() => {
    const selected: string[] = [];
    if (coverageNationwide) selected.push(COVERAGE_NATIONWIDE);
    if (coverageExport) selected.push(COVERAGE_EXPORT);
    for (const id of coverageProvinceIds) selected.push(String(id));
    return selected;
  }, [coverageNationwide, coverageExport, coverageProvinceIds]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (videoBusy) throw new Error("ویدیو هنوز در حال آپلود است");
      const trimmedName = name.trim();
      if (trimmedName.length < 3) throw new Error("نام کسب‌وکار باید حداقل ۳ کاراکتر باشد");
      const support = supportPhone.trim();
      const whatsapp = whatsappPhone.trim();
      if (whatsapp && !isValidIranPhone(normalizeIranPhone(whatsapp))) {
        throw new Error("شماره واتساپ معتبر نیست");
      }
      if (!logoFile && !existingLogoUrl) throw new Error("لوگو الزامی است");
      if (kind) {
        if (roles.length < 1) throw new Error("حداقل یک زمینه فعالیت انتخاب کنید");
        if (activityCategories.length < 1) throw new Error("حداقل یک حوزه فعالیت انتخاب کنید");
        if (cooperationTypes.length < 1) throw new Error("حداقل یک نوع همکاری انتخاب کنید");
        if (paymentTerms.length < 1) throw new Error("حداقل یک شرط پرداخت انتخاب کنید");
      }

      const formData = new FormData();
      formData.append("name", trimmedName);
      formData.append("description", description.trim());
      formData.append("supportPhone", support);
      formData.append("whatsappPhone", whatsapp ? normalizeIranPhone(whatsapp) : "");
      formData.append("websiteUrl", websiteUrl.trim());
      formData.append("instagramUrl", instagramUrl.trim());
      formData.append("telegramUrl", telegramUrl.trim());
      formData.append("address", address.trim());
      if (cityId) formData.append("cityId", String(cityId));
      formData.append("latitude", latitude == null ? "" : String(latitude));
      formData.append("longitude", longitude == null ? "" : String(longitude));
      formData.append("coverageNationwide", String(coverageNationwide));
      formData.append("coverageExport", String(coverageExport));
      formData.append("coverageProvinceIds", JSON.stringify(coverageProvinceIds));
      formData.append("yearsOfExperience", years.trim());
      if (kind) {
        formData.append("roles", JSON.stringify(roles));
        formData.append("activityCategories", JSON.stringify(activityCategories));
        formData.append("cooperationTypes", JSON.stringify(cooperationTypes));
        formData.append("paymentTerms", JSON.stringify(paymentTerms));
        formData.append(
          "interestTags",
          JSON.stringify(
            kind === "PRODUCT"
              ? interestTags
              : specialtyProduct.trim()
                ? [specialtyProduct.trim()]
                : [],
          ),
        );
      }
      formData.append("galleryPaths", JSON.stringify(galleryKeptPaths(galleryItems)));
      for (const file of galleryNewFiles(galleryItems)) formData.append("gallery", file);
      if (logoFile) formData.append("logo", logoFile);
      else if (detail.logoPath) formData.append("logoPath", detail.logoPath);
      if (coverFile) formData.append("cover", coverFile);
      else formData.append("coverPath", existingCoverUrl ? (detail.coverPath ?? "") : "");
      formData.append("videoPublicId", videoPublicId ?? "");

      return apiForm.patch(`/admin/businesses/${detail.id}/profile`, { body: formData });
    },
    onSuccess: async () => {
      toast.success("اطلاعات تأمین‌کننده ذخیره شد");
      await onSaved();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="space-y-3 rounded-xl border p-4">
      <div>
        <p className="text-[13px] font-semibold">ویرایش فروشگاه</p>
        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
          نام، معرفی، پشتیبانی، موقعیت، حوزه فعالیت، لوگو، گالری و ویدیو را از اینجا عوض کنید.
        </p>
      </div>
      <AdminTextField label="نام کسب‌وکار" value={name} onChange={setName} disabled={disabled} />
      <div className="space-y-2">
        <Label>معرفی</Label>
        <Textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="min-h-[88px] resize-none text-[13px]"
          maxLength={4000}
          disabled={disabled}
        />
      </div>
      <AdminTextField
        label="شماره پشتیبانی"
        value={supportPhone}
        onChange={(value) => setSupportPhone(sanitizePhoneInput(value))}
        dir="ltr"
        placeholder="09123456789"
        disabled={disabled}
      />
      <p className="text-[11px] leading-5 text-muted-foreground">
        این شماره روی صفحه عمومی، حتی در حالت لینک خرید، به‌عنوان پشتیبانی دیده می‌شود و برای ورود نیست.
      </p>
      <AdminSelectField
        label="استان"
        value={provinceId ? String(provinceId) : null}
        displayLabel={provinces.find((item) => item.id === provinceId)?.name ?? detail.provinceName}
        options={provinces.map((item) => ({ value: String(item.id), label: item.name }))}
        isLoading={provincesLoading}
        disabled={disabled}
        onChange={(value) => {
          const next = value ? Number(value) : null;
          setProvinceId(next);
          setCityId(null);
        }}
      />
      <AdminSelectField
        label="شهر"
        value={cityId ? String(cityId) : null}
        displayLabel={cities.find((item) => item.id === cityId)?.name ?? detail.cityName}
        options={cities.map((item) => ({ value: String(item.id), label: item.name }))}
        isLoading={citiesLoading}
        disabled={disabled || !provinceId}
        onChange={(value) => setCityId(value ? Number(value) : null)}
      />
      <AdminTextField label="آدرس" value={address} onChange={setAddress} disabled={disabled} />
      <ProductMapPicker
        latitude={latitude ?? undefined}
        longitude={longitude ?? undefined}
        markerLabel="کسب‌وکار"
        hideHeader
        disabled={disabled || saveMutation.isPending}
        onChange={(coords) => {
          setLatitude(coords?.latitude ?? null);
          setLongitude(coords?.longitude ?? null);
        }}
      />
      <SearchMultiSelect
        label="محدوده فعالیت"
        placeholder="انتخاب محدوده"
        searchPlaceholder="جستجوی استان..."
        options={coverageOptions}
        value={coverageValue}
        onChange={(selected) => {
          setCoverageNationwide(selected.includes(COVERAGE_NATIONWIDE));
          setCoverageExport(selected.includes(COVERAGE_EXPORT));
          setCoverageProvinceIds(
            selected
              .filter((id) => id !== COVERAGE_NATIONWIDE && id !== COVERAGE_EXPORT)
              .map((id) => Number(id))
              .filter((id) => Number.isFinite(id) && id > 0),
          );
        }}
        allowCustom={false}
        maxItems={40}
        disabled={disabled || provincesLoading || saveMutation.isPending}
      />
      {kind ? (
        <>
          <ChipSearchMultiSelect
            label="زمینه فعالیت"
            required
            placeholder="انتخاب زمینه فعالیت"
            hint="حداکثر ۸ مورد"
            groups={roleGroups}
            value={roles}
            onChange={setRoles}
            disabled={disabled || saveMutation.isPending}
            maxItems={8}
            resolveLabel={labelSupplierRole}
          />
          <ChipSearchMultiSelect
            label="حوزه فعالیت"
            required
            placeholder="انتخاب دسته"
            options={activityCategoryOptions}
            value={activityCategories}
            onChange={setActivityCategories}
            disabled={disabled || saveMutation.isPending}
          />
          <SearchMultiSelect
            label="نوع همکاری"
            required
            placeholder="انتخاب نوع همکاری"
            options={SUPPLIER_COOPERATION_TYPES.map((id) => ({
              id,
              label: SUPPLIER_COOPERATION_TYPE_LABELS[id],
            }))}
            value={cooperationTypes}
            onChange={setCooperationTypes}
            allowCustom={false}
            disabled={disabled || saveMutation.isPending}
          />
          <SearchMultiSelect
            label="شرایط پرداخت"
            required
            placeholder="انتخاب شرایط پرداخت"
            options={SUPPLIER_PAYMENT_TERMS.map((id) => ({
              id,
              label: SUPPLIER_PAYMENT_TERM_LABELS[id],
            }))}
            value={paymentTerms}
            onChange={setPaymentTerms}
            allowCustom={false}
            disabled={disabled || saveMutation.isPending}
          />
          {kind === "PRODUCT" ? (
            <SearchMultiSelect
              label="محصولات تخصصی قابل تامین"
              hint="اختیاری"
              placeholder="انتخاب محصولات"
              searchPlaceholder="جستجوی محصول..."
              options={productOptions}
              value={interestTags}
              onChange={setInterestTags}
              allowCustom={false}
              disabled={disabled || productCategoriesLoading || saveMutation.isPending}
            />
          ) : (
            <AdminTextField
              label={
                kind === "EQUIPMENT"
                  ? SUPPLIER_APPLY_SPECIALTY_BRAND_COPY.EQUIPMENT.label
                  : SUPPLIER_APPLY_SPECIALTY_BRAND_COPY.INPUTS.label
              }
              value={specialtyProduct}
              onChange={setSpecialtyProduct}
              placeholder={
                kind === "EQUIPMENT"
                  ? SUPPLIER_APPLY_SPECIALTY_BRAND_COPY.EQUIPMENT.placeholder
                  : SUPPLIER_APPLY_SPECIALTY_BRAND_COPY.INPUTS.placeholder
              }
              disabled={disabled || saveMutation.isPending}
            />
          )}
          <AdminTextField
            label="سال‌های تجربه"
            value={years}
            onChange={(value) => setYears(value.replace(/\D/g, "").slice(0, 2))}
            dir="ltr"
            placeholder="مثلاً ۵"
            disabled={disabled || saveMutation.isPending}
          />
        </>
      ) : null}
      <AdminTextField
        label="وب‌سایت"
        value={websiteUrl}
        onChange={setWebsiteUrl}
        dir="ltr"
        placeholder="https://"
        disabled={disabled}
      />
      <AdminTextField
        label="اینستاگرام"
        value={instagramUrl}
        onChange={setInstagramUrl}
        dir="ltr"
        placeholder="@business"
        disabled={disabled}
      />
      <AdminTextField
        label="تلگرام"
        value={telegramUrl}
        onChange={setTelegramUrl}
        dir="ltr"
        placeholder="@business"
        disabled={disabled}
      />
      <AdminTextField
        label="واتساپ"
        value={whatsappPhone}
        onChange={(value) => setWhatsappPhone(sanitizePhoneInput(value))}
        dir="ltr"
        placeholder="09123456789"
        disabled={disabled}
      />
      <LogoImagePicker
        value={logoFile}
        existingUrl={existingLogoUrl}
        onChange={setLogoFile}
        onClearExisting={() => setExistingLogoUrl(null)}
        disabled={disabled || saveMutation.isPending}
        label="لوگو کسب‌وکار *"
        hint="لوگو الزامی است"
      />
      <LogoImagePicker
        value={coverFile}
        existingUrl={existingCoverUrl}
        onChange={setCoverFile}
        onClearExisting={() => setExistingCoverUrl(null)}
        disabled={disabled || saveMutation.isPending}
        label="تصویر کاور"
        hint="اختیاری"
      />
      <ImageGalleryPicker
        title="گالری تصاویر"
        description="حداکثر ۱۲ تصویر"
        items={galleryItems}
        onChange={setGalleryItems}
        maxCount={12}
        disabled={disabled || saveMutation.isPending}
      />
      <div className="space-y-2">
        <p className="text-[13px] font-medium">ویدیوی معرفی</p>
        <ListingVideoUploader
          channel="products"
          size="compact"
          disabled={disabled || saveMutation.isPending}
          initialVideo={initialVideo}
          onPublicIdChange={setVideoPublicId}
          onBusyChange={setVideoBusy}
        />
      </div>
      <Button
        type="button"
        className="w-full"
        disabled={disabled || saveMutation.isPending || videoBusy}
        onClick={() => saveMutation.mutate()}
      >
        {saveMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
        ذخیره تغییرات
      </Button>
    </section>
  );
};

const resolveStacks = (detail: AdminBusinessRow): BusinessStack[] => {
  if (Array.isArray(detail.stacks) && detail.stacks.length > 0) {
    return detail.stacks;
  }
  const fallback: BusinessStack[] = [];
  if (detail.product) {
    fallback.push({
      kind: "PRODUCT",
      name: detail.product.name,
      status: detail.product.status,
    });
  }
  if (detail.inputs) {
    fallback.push({
      kind: "INPUTS",
      name: detail.inputs.name,
      status: detail.inputs.status,
    });
  }
  if (detail.equipment) {
    fallback.push({
      kind: "EQUIPMENT",
      name: detail.equipment.name,
      status: detail.equipment.status,
    });
  }
  return fallback;
};

export const AdminBusinessesPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, close, mode, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reasonDraft, setReasonDraft] = useState("");
  const [revokeKind, setRevokeKind] = useState<GoodsKind | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [deleteReason, setDeleteReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    setReasonDraft("");
    setRevokeKind(null);
    setRevokeReason("");
    setDeleteReason("");
    setConfirmDelete(false);
  }, [recordId]);

  const listQuery = useQuery({
    queryKey: ["admin", "businesses", pageIndex, debouncedSearch, statusFilter],
    queryFn: async () => {
      const response = await adminApi.list<AdminBusinessRow>("businesses", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "businesses", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminBusinessRow>("businesses", recordId!);
      return response.data;
    },
  });

  const suspendMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: "ACTIVE" | "SUSPENDED";
      reason?: string;
    }) =>
      adminApi.post<
        AdminBusinessRow,
        { status: "ACTIVE" | "SUSPENDED"; reason?: string }
      >(`businesses/${id}/suspend`, { status, reason }),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "ACTIVE" ? "پروفایل فعال شد" : "پروفایل غیرفعال شد",
      );
      setReasonDraft("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const revokeMutation = useMutation({
    mutationFn: async ({
      id,
      kind,
      reason,
    }: {
      id: number;
      kind: GoodsKind;
      reason: string;
    }) =>
      adminApi.post<AdminBusinessRow, { kind: GoodsKind; reason: string }>(
        `businesses/${id}/revoke-kind`,
        { kind, reason },
      ),
    onSuccess: async (_data, variables) => {
      toast.success(
        `تأیید ${KIND_LABELS[variables.kind]} لغو شد — می‌توانید نوع درست را دوباره ثبت کنید`,
      );
      setRevokeKind(null);
      setRevokeReason("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const listingModeMutation = useMutation({
    mutationFn: async ({
      id,
      listingMode,
    }: {
      id: number;
      listingMode: "INQUIRY" | "BUY_LINK";
    }) =>
      adminApi.patch<AdminBusinessRow, { listingMode: "INQUIRY" | "BUY_LINK" }>(
        `businesses/${id}/listing-mode`,
        { listingMode },
      ),
    onSuccess: async () => {
      toast.success("نحوه فروش ذخیره شد");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const softDeleteMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) =>
      adminApi.post<{ id: number; deleted: true }, { reason: string }>(
        `businesses/${id}/soft-delete`,
        { reason },
      ),
    onSuccess: async () => {
      toast.success("تأمین‌کننده حذف شد؛ متقاضی می‌تواند دوباره درخواست بدهد");
      setDeleteReason("");
      setConfirmDelete(false);
      close();
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<AdminBusinessRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "نام",
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-semibold">{row.original.name}</p>
            <p className="truncate text-xs text-muted-foreground" dir="ltr">
              {row.original.ownerUserId == null
                ? "تحت مدیریت پلتفرم"
                : (row.original.ownerPhone ?? row.original.contactPhone ?? "—")}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "kinds",
        header: "فعالیت",
        cell: ({ row }) =>
          (row.original.kinds ?? [])
            .map((k) => KIND_LABELS[k as GoodsKind] ?? k)
            .join("، ") || "—",
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => (
          <BusinessStatusBadge status={row.original.status} size="md" />
        ),
      },
      {
        accessorKey: "trustLevel",
        header: "درخواست‌ها",
        cell: ({ row }) =>
          (row.original.trustLevel ?? 1) >= 2 ? (
            <span className="text-xs font-semibold text-emerald-700">باز</span>
          ) : (
            <span className="text-xs font-semibold text-amber-700">قفل</span>
          ),
      },
    ],
    [],
  );

  const detail = detailQuery.data;
  const isLive = detail?.status === "ACTIVE";
  const reasonReady = reasonDraft.trim().length >= 10;
  const revokeReasonReady = revokeReason.trim().length >= 10;
  const deleteReasonReady = deleteReason.trim().length >= 10;
  const stacks = detail ? resolveStacks(detail) : [];
  const verifyMutation = useMutation({
    mutationFn: async ({
      id,
      trustLevel,
    }: {
      id: number;
      trustLevel: 1 | 2;
    }) =>
      adminApi.patch(`supplier-trust-verifications/business/${id}/level`, {
        trustLevel,
      }),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.trustLevel >= 2
          ? "تأمین‌کننده تأیید شد و درخواست‌ها باز شد"
          : "تأیید برداشته شد و درخواست‌ها قفل شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "تغییر تأیید انجام نشد");
    },
  });

  const busy =
    suspendMutation.isPending ||
    revokeMutation.isPending ||
    softDeleteMutation.isPending ||
    listingModeMutation.isPending ||
    verifyMutation.isPending;

  return (
    <div className="space-y-6" dir="rtl">
      <AdminPageHeader
        title="پروفایل تأمین‌کنندگان"
        description="فعال / غیرفعال، تأیید برای باز شدن درخواست‌ها، یا حذف تأمین‌کننده"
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
            placeholder: "جستجو نام، تلفن، اسلاگ…",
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
            icon: Building2,
            title: "پروفایلی نیست",
            description: "با این فیلتر تأمین‌کننده‌ای پیدا نشد.",
          },
        }}
      />

      <AdminDetailSheet
        title="مدیریت پروفایل تأمین‌کننده"
        description={detail?.name}
        isLoading={detailQuery.isLoading}
      >
        {detail ? (
          <div className="space-y-5 text-sm" dir="rtl">
            <section className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">{detail.name}</p>
                    <BusinessStatusBadge status={detail.status} size="md" />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                {detail.ownerUserId == null ? (
                  "تحت مدیریت پلتفرم"
                ) : (
                  <>
                    {detail.ownerName ? `${detail.ownerName} · ` : ""}
                    <span dir="ltr">
                      {detail.ownerPhone ?? detail.contactPhone ?? "—"}
                    </span>
                  </>
                )}
              </p>
            </section>

            <section
              className={cn(
                "rounded-xl border p-4",
                (detail.trustLevel ?? 1) >= 2
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-amber-200 bg-amber-50/60",
              )}
            >
              <p className="text-[13px] font-semibold text-slate-900">
                {(detail.trustLevel ?? 1) >= 2
                  ? "درخواست‌های تأمین برای این حساب باز است."
                  : "درخواست‌ها قفل است. بدون تأیید ادمین، مالک نمی‌تواند درخواست ببیند یا پیشنهاد بدهد."}
              </p>
              <Button
                type="button"
                className="mt-3 w-full"
                variant={(detail.trustLevel ?? 1) >= 2 ? "outline" : "default"}
                disabled={busy}
                onClick={() =>
                  verifyMutation.mutate({
                    id: detail.id,
                    trustLevel: (detail.trustLevel ?? 1) >= 2 ? 1 : 2,
                  })
                }
              >
                {verifyMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <BadgeCheck className="size-4" />
                )}
                {(detail.trustLevel ?? 1) >= 2
                  ? "برداشتن تأیید و قفل درخواست‌ها"
                  : "تأیید و باز کردن درخواست‌ها"}
              </Button>
            </section>

            {detail.ownerUserId == null ? (
              <>
                <PlatformBusinessEditSection
                  detail={detail}
                  disabled={busy}
                  onSaved={async () => {
                    await queryClient.invalidateQueries({
                      queryKey: ["admin", "businesses"],
                    });
                  }}
                />
                <OwnerClaimSection
                  businessId={detail.id}
                  pendingPhone={detail.claimPhone}
                  disabled={busy}
                  onConnected={async () => {
                    await queryClient.invalidateQueries({
                      queryKey: ["admin", "businesses"],
                    });
                  }}
                />
              </>
            ) : null}

            <section className="space-y-3 rounded-xl border p-4">
              <div>
                <p className="text-[13px] font-semibold">نحوه فروش</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  استعلام برای تأمین‌کننده عادی است. لینک خرید مخصوص فروشگاه
                  آنلاین است و هنگام ثبت کالا لینک می‌خواهد.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["INQUIRY", "استعلام"],
                    ["BUY_LINK", "لینک خرید"],
                  ] as const
                ).map(([value, label]) => {
                  const selected = (detail.listingMode ?? "INQUIRY") === value;
                  return (
                    <Button
                      key={value}
                      type="button"
                      variant={selected ? "default" : "outline"}
                      disabled={busy || selected}
                      onClick={() =>
                        listingModeMutation.mutate({
                          id: detail.id,
                          listingMode: value,
                        })
                      }
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                <div>
                <p className="text-[13px] font-semibold">کاتالوگ این تأمین‌کننده</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  همان فرم مدیر کسب‌وکار: محصول برای تأمین‌کننده محصول، نهاده برای
                  نهاده، تجهیزات برای تجهیزات.
                  </p>
                </div>
              {stacks.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">
                  هنوز نوع فعالیتی تأیید نشده؛ اول عضویت را تأیید کنید.
                </p>
              ) : (
                <div className="space-y-2">
                  {stacks.map((stack) => {
                    const canAdd = isLive && stack.status === "ACTIVE";
                    return (
                      <Button
                        key={stack.kind}
                        asChild={canAdd}
                        type="button"
                        className="h-10 w-full justify-center gap-1.5"
                        disabled={!canAdd}
                        variant={canAdd ? "default" : "outline"}
                      >
                        {canAdd ? (
                          <Link
                            href={adminSupplierListingNewHref(
                              detail.id,
                              stack.kind,
                            )}
                          >
                            <PackagePlus className="size-4" />
                            {adminSupplierCatalogAddLabel(stack.kind)}
                          </Link>
                        ) : (
                          <>
                            <PackagePlus className="size-4" />
                            {adminSupplierCatalogAddLabel(stack.kind)}
                            <span className="text-[11px] font-normal opacity-80">
                              (پروفایل باید فعال باشد)
                            </span>
                          </>
                        )}
                      </Button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3 rounded-xl border p-4">
              <div>
                <p className="text-[13px] font-semibold">انواع فعالیت تأییدشده</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  اگر نوع اشتباه تأیید شده (مثلاً نهاده به‌جای محصول)، همان نوع را لغو
                  کنید؛ سپس از صفحه عضویت مربوطه دوباره ثبت کنید.
                </p>
                  </div>
              {stacks.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">
                  هیچ استک کالایی فعال نیست.
                </p>
              ) : (
                <div className="space-y-2">
                  {stacks.map((stack) => {
                    const isRevokingThis = revokeKind === stack.kind;
                      return (
                      <div
                        key={stack.kind}
                        className="rounded-lg border border-border/80 bg-muted/20 px-3 py-2.5"
                      >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0">
                            <p className="text-[13px] font-semibold">
                              {KIND_LABELS[stack.kind]}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {stack.name} ·{" "}
                              {stack.status === "ACTIVE" ? "فعال" : "غیرفعال"}
                              </p>
                            </div>
                          <Button
                            type="button"
                            size="sm"
                            variant={isRevokingThis ? "secondary" : "outline"}
                            className="h-8 gap-1.5 text-[11px]"
                            disabled={busy}
                            onClick={() => {
                              setRevokeKind(isRevokingThis ? null : stack.kind);
                              setRevokeReason("");
                            }}
                          >
                            <Undo2 className="size-3.5" />
                            {isRevokingThis ? "انصراف" : "لغو تأیید این نوع"}
                          </Button>
                        </div>
                        {isRevokingThis ? (
                          <div className="mt-3 space-y-2 border-t border-border/60 pt-3">
                            <p className="text-[11px] leading-5 text-amber-900">
                              پروفایل {KIND_LABELS[stack.kind]} حذف می‌شود، آگهی‌های همان
                              نوع مخفی می‌شوند، و متقاضی می‌تواند دوباره برای نوع درست اقدام
                              کند.
                            </p>
                            <Textarea
                              value={revokeReason}
                              onChange={(e) => setRevokeReason(e.target.value)}
                              placeholder="دلیل لغو (الزامی) — مثلاً تأیید اشتباه نوع فعالیت…"
                              className="min-h-[80px] resize-none bg-white text-[13px]"
                              maxLength={2000}
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="destructive"
                                className="h-9 gap-1.5"
                                disabled={busy || !revokeReasonReady}
                                onClick={() =>
                                  revokeMutation.mutate({
                                    id: detail.id,
                                    kind: stack.kind,
                                    reason: revokeReason.trim(),
                                  })
                                }
                              >
                                {revokeMutation.isPending ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <Undo2 className="size-4" />
                                )}
                                تأیید لغو {KIND_LABELS[stack.kind]}
                              </Button>
                              <Button
                                asChild
                                type="button"
                                variant="outline"
                                className="h-9"
                              >
                                <Link href={adminMembershipNewPath(stack.kind)}>
                                  ثبت دوباره ({KIND_LABELS[stack.kind]})
                                </Link>
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {(["PRODUCT", "INPUTS", "EQUIPMENT"] as GoodsKind[])
                  .filter((kind) => !stacks.some((stack) => stack.kind === kind))
                  .map((kind) => (
                            <Button
                      key={kind}
                      asChild
                              type="button"
                              size="sm"
                      variant="ghost"
                      className="h-8 text-[11px]"
                    >
                      <Link href={adminMembershipNewPath(kind)}>
                        افزودن {KIND_LABELS[kind]}
                      </Link>
                    </Button>
                  ))}
              </div>
            </section>

            <section
              className={cn(
                "rounded-xl border p-4",
                isLive
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-amber-200 bg-amber-50/60",
              )}
            >
              <p className="text-[13px] font-semibold text-slate-900">
                {isLive
                  ? "پروفایل در لیست و نقشه عمومی نمایش داده می‌شود."
                  : "پروفایل از لیست، نقشه و صفحه عمومی مخفی است. مدیریت مالک هم قفل می‌شود."}
              </p>
              {!isLive && detail.statusReason ? (
                <p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-[12px] leading-6 text-amber-950">
                  دلیل ثبت‌شده: {detail.statusReason}
                </p>
              ) : null}
              {isLive ? (
                <div className="mt-3 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    دلیل غیرفعال‌سازی کل پروفایل (الزامی)
                  </label>
                  <Textarea
                    value={reasonDraft}
                    onChange={(e) => setReasonDraft(e.target.value)}
                    placeholder="مثلاً تخلف، مدارک ناقص، درخواست کاربر…"
                    className="min-h-[88px] resize-none bg-white text-[13px]"
                    maxLength={2000}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    حداقل ۱۰ نویسه
                    {reasonDraft.trim().length > 0
                      ? ` — ${reasonDraft.trim().length.toLocaleString("fa-IR")}`
                      : ""}
                  </p>
                </div>
              ) : null}
              <Button
                type="button"
                className="mt-3 w-full"
                variant={isLive ? "destructive" : "default"}
                disabled={busy || (isLive && !reasonReady)}
                              onClick={() =>
                  suspendMutation.mutate({
                    id: detail.id,
                    status: isLive ? "SUSPENDED" : "ACTIVE",
                    reason: isLive ? reasonDraft.trim() : undefined,
                  })
                }
              >
                {suspendMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Power className="size-4" />
                )}
                {isLive ? "غیرفعال کردن کل پروفایل" : "فعال کردن پروفایل"}
                            </Button>
            </section>

            <section className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
              <p className="text-[13px] font-semibold text-rose-950">
                حذف تأمین‌کننده (حذف نرم)
              </p>
              <p className="mt-1 text-[11px] leading-5 text-rose-900/80">
                پروفایل و آگهی‌ها حذف نرم می‌شوند و درخواست‌های باز رد می‌شوند. مالک
                می‌تواند از اول دوباره درخواست عضویت بدهد. برای اشتباه یک نوع فعالیت، از
                «لغو تأیید» بالا استفاده کنید.
              </p>
              {!confirmDelete ? (
                            <Button
                              type="button"
                              variant="outline"
                  className="mt-3 w-full border-rose-300 text-rose-800 hover:bg-rose-100"
                  disabled={busy}
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="size-4" />
                  حذف تأمین‌کننده…
                </Button>
              ) : (
                <div className="mt-3 space-y-2">
                  <Textarea
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="دلیل حذف (الزامی) — برای مالک ارسال می‌شود…"
                    className="min-h-[88px] resize-none bg-white text-[13px]"
                    maxLength={2000}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    حداقل ۱۰ نویسه
                    {deleteReason.trim().length > 0
                      ? ` — ${deleteReason.trim().length.toLocaleString("fa-IR")}`
                      : ""}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      className="h-9 gap-1.5"
                      disabled={busy || !deleteReasonReady}
                              onClick={() =>
                        softDeleteMutation.mutate({
                          id: detail.id,
                          reason: deleteReason.trim(),
                        })
                      }
                    >
                      {softDeleteMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                      تأیید حذف تأمین‌کننده
                            </Button>
                            <Button
                              type="button"
                      variant="ghost"
                      className="h-9"
                      disabled={busy}
                              onClick={() => {
                        setConfirmDelete(false);
                        setDeleteReason("");
                      }}
                    >
                      انصراف
                            </Button>
                          </div>
                  </div>
                )}
              </section>
          </div>
        ) : null}
      </AdminDetailSheet>
    </div>
  );
};
