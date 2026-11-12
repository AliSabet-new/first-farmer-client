"use client";

import { useEffect, useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Building2,
  Check,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  PackagePlus,
  PencilLine,
  Save,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  AdminSelectField,
  AdminTextField,
} from "@/features/admin/components/admin-form-fields.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { AdminSupplierMediaPreview } from "@/features/admin/components/admin-supplier-media-preview.view";
import {
  ADMIN_MEMBERSHIP_KIND_LABELS,
  adminMembershipBasePath,
  type AdminMembershipKind,
} from "@/features/admin/utils/admin-membership-kind";
import {
  adminSupplierCatalogAddLabel,
  adminSupplierListingNewHref,
} from "@/features/businesses/api/listing-owner-path";
import { isBusinessKind } from "@/features/businesses/business-kind";
import { buildServiceProviderCorrectionReason, SERVICE_PROVIDER_CORRECTION_SECTIONS } from "@/features/admin/utils/service-provider-correction.utils";
import { buildServiceSpecialtyRows } from "@/features/admin/utils/service-specialty-display.utils";
import { appendSupplierMediaFiles } from "@/features/businesses/api/use-create-supplier-application.api";
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import type {
  ApiResponse,
  BusinessKindPayload,
  SupplierApplication,
  SupplierDocument,
} from "@/features/businesses/types";
import {
  SERVICE_CATEGORY_CONFIG,
  CLIENT_SERVICE_CATEGORIES_PHASE0,
  serviceCategoriesRequireHomeCity,
} from "@/features/service-providers/service-category.registry";
import {
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_PAYMENT_TERM_LABELS,
  ALL_SUPPLIER_TRANSACTION_TYPE_LABELS,
  parseActivityScopes,
  splitActivityScopes,
  labelSupplierRole,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  SUPPLIER_CORRECTION_SECTIONS,
  buildSupplierCorrectionReason,
} from "@/features/suppliers/apply/supplier-correction.utils";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { apiForm } from "@/lib/api-client";
import { asStringList } from "@/lib/as-string-list";
import { cn } from "@/lib/utils";

const toListingVideo = (
  video:
    | {
        publicId: string;
        title?: string | null;
        status?: string;
        playerUrl?: string | null;
        hlsUrl?: string | null;
        mp4Url?: string | null;
        thumbnailUrl?: string | null;
        durationSec?: number | null;
      }
    | null
    | undefined,
): ListingVideo | null => {
  if (!video?.publicId) return null;
  return {
    publicId: video.publicId,
    title: video.title ?? null,
    status: (video.status as ListingVideo["status"] | undefined) ?? "ready",
    playerUrl: video.playerUrl ?? null,
    hlsUrl: video.hlsUrl ?? null,
    mp4Url: video.mp4Url ?? null,
    thumbnailUrl: video.thumbnailUrl ?? null,
    durationSec: video.durationSec ?? null,
  };
};

const asKindPayload = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
};

const readRegistrationIdentity = (payload: Record<string, unknown> | null) => {
  const raw = payload?.identity;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const row = raw as Record<string, unknown>;
  const nationalId = typeof row.nationalId === "string" ? row.nationalId : "";
  const referralCode = typeof row.referralCode === "string" ? row.referralCode : "";
  if (!nationalId) return null;
  return { nationalId, referralCode };
};

const labelRoles = (roles: string[]) => roles.map(labelSupplierRole).join("، ");

const labelList = (
  values: string[],
  labels: Record<string, string>,
) =>
  values
    .filter((value) => value in labels)
    .map((value) => labels[value] ?? value)
    .join("، ");

type EditFormState = {
  displayName: string;
  description: string;
  contactPhone: string;
  whatsappPhone: string;
  websiteUrl: string;
  instagramUrl: string;
  telegramUrl: string;
  address: string;
  provinceId: number | null;
  cityId: number | null;
  yearsOfExperience: string;
  interestTags: string;
  coverageNotes: string;
  coverageNationwide: boolean;
  coverageExport: boolean;
  serviceCategories: string[];
};

const toEditForm = (detail: SupplierApplication): EditFormState => {
  const payload = asKindPayload(detail.kindPayload);
  const years =
    detail.yearsOfExperience ??
    (typeof payload?.yearsOfExperience === "number"
      ? payload.yearsOfExperience
      : null);
  const tags = asStringList(detail.interestTags ?? payload?.interestTags);
  const categories = asStringList(detail.kindPayload?.categories ?? payload?.categories);
  return {
    displayName: detail.displayName ?? "",
    description: detail.description ?? "",
    contactPhone: detail.contactPhone ?? "",
    whatsappPhone: detail.whatsappPhone ?? "",
    websiteUrl: detail.websiteUrl ?? "",
    instagramUrl: detail.instagramUrl ?? "",
    telegramUrl: detail.telegramUrl ?? "",
    address: detail.address ?? detail.addressLine ?? "",
    provinceId: detail.provinceId ?? null,
    cityId: detail.cityId ?? null,
    yearsOfExperience: years != null ? String(years) : "",
    interestTags: tags.join("، "),
    coverageNotes: String(
      detail.coverageNotes ?? payload?.coverageNotes ?? "",
    ),
    coverageNationwide: Boolean(
      detail.coverageNationwide ?? payload?.coverageNationwide,
    ),
    coverageExport: Boolean(detail.coverageExport ?? payload?.coverageExport),
    serviceCategories: categories,
  };
};

type MediaEditState = {
  logoFile: File | null;
  existingLogoPath: string | null;
  coverFile: File | null;
  existingCoverPath: string | null;
  galleryItems: GalleryItem[];
  videoPublicId: string | null;
  videoBusy: boolean;
};

const toGalleryItems = (detail: SupplierApplication): GalleryItem[] => {
  if (detail.media?.gallery?.length) {
    return detail.media.gallery.map((item) => ({
      source: "existing" as const,
      path: item.path,
      url: item.url,
    }));
  }
  return asStringList(detail.galleryPaths).map((path) => ({
    source: "existing" as const,
    path,
  }));
};

const toMediaEdit = (detail: SupplierApplication): MediaEditState => ({
  logoFile: null,
  existingLogoPath: detail.media?.logoUrl ?? detail.logoPath ?? null,
  coverFile: null,
  existingCoverPath: detail.media?.coverUrl ?? detail.coverPath ?? null,
  galleryItems: toGalleryItems(detail),
  videoPublicId:
    detail.media?.video?.publicId ??
    detail.video?.publicId ??
    detail.videoPublicId ??
    null,
  videoBusy: false,
});

type AdminMembershipApplicationDetailPageProps = {
  kind: AdminMembershipKind;
  applicationId: number;
};

export const AdminMembershipApplicationDetailPage = ({
  kind,
  applicationId,
}: AdminMembershipApplicationDetailPageProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const basePath = adminMembershipBasePath(kind);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditFormState | null>(null);
  const [media, setMedia] = useState<MediaEditState | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [correctionSections, setCorrectionSections] = useState<string[]>([]);
  const [shahkarResult, setShahkarResult] = useState<{
    matched: boolean;
    nationalId?: string;
    mobile?: string;
    message?: string;
  } | null>(null);

  const detailQuery = useQuery({
    queryKey: ["admin", "supplier-applications", "detail", applicationId, kind],
    queryFn: async () => {
      const resource =
        kind === "SERVICE" ? "service-applications" : "business-applications";
      const response = await adminApi.one<SupplierApplication>(
        resource,
        applicationId,
      );
      return response.data;
    },
  });

  const detail = detailQuery.data ?? null;

  const shahkarMutation = useMutation({
    mutationFn: async () => {
      const resource =
        kind === "SERVICE" ? "service-applications" : "business-applications";
      const response = await adminApi.post<
        {
          matched: boolean;
          nationalId: string;
          mobile: string;
          message?: string;
        },
        Record<string, never>
      >(`${resource}/${applicationId}/shahkar-check`, {});
      return response.data;
    },
    onSuccess: (data) => {
      if (!data) return;
      setShahkarResult({
        matched: Boolean(data.matched),
        nationalId: data.nationalId,
        mobile: data.mobile,
        message: data.message,
      });
      toast[data.matched ? "success" : "error"](
        data.matched
          ? "کد ملی با موبایل حساب مطابقت دارد"
          : "کد ملی با موبایل حساب مطابقت ندارد",
      );
    },
    onError: (error: Error) => {
      setShahkarResult(null);
      toast.error(error.message || "استعلام شاهکار ناموفق بود");
    },
  });
  const { data: provinces = [] } = useProvinces();
  const { data: cities = [] } = useCities(form?.provinceId ?? detail?.provinceId ?? null);

  useEffect(() => {
    if (detail) {
      setForm(toEditForm(detail));
      setMedia(toMediaEdit(detail));
    }
  }, [detail]);

  const kindPayload = asKindPayload(detail?.kindPayload);
  const registrationIdentity = readRegistrationIdentity(kindPayload);
  const interestTags = asStringList(
    detail?.interestTags ?? kindPayload?.interestTags,
  );
  const supplierRoles = asStringList(
    detail?.supplierRoles ?? kindPayload?.roles,
  );
  const activityCategories = asStringList(
    detail?.kindPayload?.activityCategories ?? kindPayload?.activityCategories,
  );
  const serviceCategories = asStringList(
    detail?.kindPayload?.categories ?? kindPayload?.categories,
  );
  const coverageProvinceIds = (
    Array.isArray(detail?.coverageProvinceIds)
      ? detail.coverageProvinceIds
      : Array.isArray(kindPayload?.coverageProvinceIds)
        ? (kindPayload.coverageProvinceIds as number[])
        : []
  ).filter((id): id is number => typeof id === "number");
  const documents = Array.isArray(detail?.documents) ? detail.documents : [];
  const scopes = detail
    ? splitActivityScopes(
        parseActivityScopes([
          ...asStringList(detail.transactionTypes ?? kindPayload?.transactionTypes),
          ...asStringList(detail.cooperationTypes ?? kindPayload?.cooperationTypes),
          ...asStringList(detail.paymentTerms ?? kindPayload?.paymentTerms),
          ...asStringList(detail.activityScopes),
        ]),
      )
    : null;

  const coverageProvinceLabels = useMemo(() => {
    if (coverageProvinceIds.length === 0) return "";
    return coverageProvinceIds
      .map((id) => provinces.find((item) => item.id === id)?.name ?? `#${id}`)
      .join("، ");
  }, [coverageProvinceIds, provinces]);

  const specialtyRows = useMemo(() => {
    if (kind !== "SERVICE") return [];
    return buildServiceSpecialtyRows(
      serviceCategories,
      kindPayload?.specialtyPayload,
    );
  }, [kind, kindPayload?.specialtyPayload, serviceCategories]);

  const serviceCategoryLabel = useMemo(() => {
    if (kind !== "SERVICE" || serviceCategories.length === 0) return null;
    return serviceCategories
      .map((id) =>
        id in SERVICE_CATEGORY_CONFIG
          ? SERVICE_CATEGORY_CONFIG[id as keyof typeof SERVICE_CATEGORY_CONFIG]
              .labelFa
          : id,
      )
      .join("، ");
  }, [kind, serviceCategories]);

  const correctionOptions =
    kind === "SERVICE"
      ? SERVICE_PROVIDER_CORRECTION_SECTIONS
      : SUPPLIER_CORRECTION_SECTIONS;

  const reviewMutation = useMutation({
    mutationFn: async (body: {
      status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
      rejectReason?: string;
    }) => {
      const resource =
        kind === "SERVICE" ? "service-applications" : "business-applications";
      return adminApi.post<SupplierApplication, { action: string; reason?: string }>(
        `${resource}/${applicationId}/review`,
        {
          action:
            body.status === "APPROVED"
              ? "APPROVE"
              : body.status === "REJECTED"
                ? "REJECT"
                : "CHANGES_REQUESTED",
          reason: body.rejectReason,
        },
      );
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "APPROVED"
          ? kind === "SERVICE"
            ? "درخواست تأیید و پروفایل خدمات ایجاد شد"
            : "درخواست تأیید و کسب‌وکار ایجاد شد"
          : variables.status === "CHANGES_REQUESTED"
            ? "درخواست اصلاح برای متقاضی ارسال شد"
            : "درخواست رد شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "supplier-applications"] });
      router.push(basePath);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const resource =
        kind === "SERVICE" ? "service-applications" : "business-applications";
      return apiForm.patch<ApiResponse<SupplierApplication>>(
        `/admin/${resource}/${applicationId}`,
        { body: formData },
      );
    },
    onSuccess: async () => {
      toast.success("تغییرات ذخیره شد");
      setEditing(false);
      await queryClient.invalidateQueries({
        queryKey: ["admin", "supplier-applications", "detail", applicationId],
      });
      await queryClient.invalidateQueries({ queryKey: ["admin", "supplier-applications"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const submitReview = (status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED") => {
    if (status === "APPROVED") {
      reviewMutation.mutate({ status: "APPROVED" });
      return;
    }
    const note = rejectReason.trim();
    if (status === "CHANGES_REQUESTED") {
      if (correctionSections.length === 0) {
        toast.error("حداقل یک بخش نیازمند اصلاح را انتخاب کنید");
        return;
      }
      if (note.length < 3) {
        toast.error("توضیح اصلاحات را برای متقاضی بنویسید");
        return;
      }
      const reason =
        kind === "SERVICE"
          ? buildServiceProviderCorrectionReason(correctionSections, note)
          : buildSupplierCorrectionReason(correctionSections, note);
      reviewMutation.mutate({ status, rejectReason: reason });
      return;
    }
    if (note.length < 3) {
      toast.error("دلیل رد درخواست را بنویسید");
      return;
    }
    reviewMutation.mutate({ status, rejectReason: note });
  };

  const saveEdits = () => {
    if (!detail || !form || !media) return;
    if (media.videoBusy) {
      toast.error("صبر کنید تا آپلود ویدیو تمام شود");
      return;
    }
    if (form.displayName.trim().length < 3) {
      toast.error("نام نمایشی باید حداقل ۳ کاراکتر باشد");
      return;
    }
    const requiresHomeCity =
      kind === "SERVICE"
        ? serviceCategoriesRequireHomeCity(form.serviceCategories)
        : true;
    if (requiresHomeCity && !form.cityId) {
      toast.error("شهر را انتخاب کنید");
      return;
    }
    if (!media.logoFile && !media.existingLogoPath) {
      toast.error("لوگو الزامی است");
      return;
    }

    const existingPayload = (asKindPayload(detail.kindPayload) ??
      {}) as BusinessKindPayload & Record<string, unknown>;
    const tags = form.interestTags
      .split(/[،,]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30);
    const years = form.yearsOfExperience.trim()
      ? Number(form.yearsOfExperience)
      : null;

    let kindPayload: Record<string, unknown>;
    if (kind === "SERVICE") {
      if (form.serviceCategories.length === 0) {
        toast.error("حداقل یک دسته خدمات انتخاب کنید");
        return;
      }
      kindPayload = {
        ...existingPayload,
        schemaVersion: 1,
        categories: form.serviceCategories,
        coverageProvinceIds: existingPayload.coverageProvinceIds ?? [],
        coverageNationwide: form.coverageNationwide,
        coverageNotes: form.coverageNotes.trim() || null,
        defaultServiceRadiusKm: null,
        presenceSharingEnabled: form.serviceCategories.some(
          (id) =>
            SERVICE_CATEGORY_CONFIG[id as keyof typeof SERVICE_CATEGORY_CONFIG]
              ?.supportsLivePresence,
        ),
        yearsOfExperience: Number.isFinite(years) ? years : null,
        interestTags: tags,
        specialtyPayload: existingPayload.specialtyPayload ?? {},
      };
    } else {
      kindPayload = {
        ...existingPayload,
        schemaVersion: 1,
        coverageNationwide: form.coverageNationwide,
        coverageExport: form.coverageExport,
        coverageNotes: form.coverageNotes.trim() || null,
        yearsOfExperience: Number.isFinite(years) ? years : null,
        interestTags: tags,
      };
    }

    const formData = new FormData();
    if (kind !== "SERVICE") {
      formData.append("kind", kind);
    }
    formData.append("displayName", form.displayName.trim());
    formData.append("description", form.description.trim());
    formData.append("contactPhone", form.contactPhone.trim());
    formData.append("whatsappPhone", form.whatsappPhone.trim());
    formData.append("websiteUrl", form.websiteUrl.trim());
    formData.append("instagramUrl", form.instagramUrl.trim());
    formData.append("telegramUrl", form.telegramUrl.trim());
    formData.append("address", form.address.trim());
    if (form.cityId) {
      formData.append("cityId", String(form.cityId));
    } else if (kind === "SERVICE" && !requiresHomeCity) {
      formData.append("cityId", "");
    }
    formData.append("kindPayload", JSON.stringify(kindPayload));
    formData.append(
      "galleryPaths",
      JSON.stringify(galleryKeptPaths(media.galleryItems)),
    );

    if (media.videoPublicId) {
      formData.append("videoPublicId", media.videoPublicId);
    } else {
      formData.append("videoPublicId", "");
    }

    if (!media.coverFile && !media.existingCoverPath) {
      formData.append("coverPath", "");
    }

    appendSupplierMediaFiles(formData, {
      logo: media.logoFile,
      cover: media.coverFile,
      gallery: galleryNewFiles(media.galleryItems),
    });

    updateMutation.mutate(formData);
  };

  if (detailQuery.isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!detail || !form) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">درخواست یافت نشد.</p>
        <Button variant="outline" onClick={() => router.push(basePath)}>
          بازگشت به فهرست
        </Button>
      </div>
    );
  }

  const locationLabel =
    [detail.cityName, detail.provinceName].filter(Boolean).join("، ") || "—";
  const hasSocialLinks = Boolean(
    detail.websiteUrl || detail.instagramUrl || detail.telegramUrl,
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-36" dir="rtl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <Button
            type="button"
            variant="ghost"
            className="-ms-2 h-8 px-2 text-muted-foreground"
            onClick={() => router.push(basePath)}
          >
            <ArrowRight className="size-4" />
            بازگشت
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">{detail.displayName}</h1>
            <AdminApprovalBadge status={detail.status} />
            {serviceCategoryLabel ? (
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-500/20">
                {serviceCategoryLabel}
              </span>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {ADMIN_MEMBERSHIP_KIND_LABELS[kind]} · شناسه{" "}
            {detail.id.toLocaleString("fa-IR")}
            {detail.createdAt
              ? ` · ثبت ${new Date(detail.createdAt).toLocaleDateString("fa-IR")}`
              : ""}
            {detail.userId != null
              ? ` · کاربر #${detail.userId.toLocaleString("fa-IR")}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {editing ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setForm(toEditForm(detail));
                  setMedia(toMediaEdit(detail));
                  setEditing(false);
                }}
                disabled={updateMutation.isPending}
              >
                انصراف
              </Button>
              <Button
                type="button"
                onClick={saveEdits}
                disabled={updateMutation.isPending || Boolean(media?.videoBusy)}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                ذخیره تغییرات
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" onClick={() => setEditing(true)}>
              <PencilLine className="size-4" />
              ویرایش
            </Button>
          )}
        </div>
      </div>

      {editing && form && media ? (
        <EditPanel
          kind={kind}
          form={form}
          setForm={setForm}
          media={media}
          setMedia={setMedia}
          initialVideo={toListingVideo(detail.media?.video ?? detail.video)}
          provinces={provinces}
          cities={cities}
          disabled={updateMutation.isPending}
          requiresHomeCity={
            kind === "SERVICE"
              ? serviceCategoriesRequireHomeCity(form.serviceCategories)
              : true
          }
        />
      ) : editing ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          در حال آماده‌سازی فرم ویرایش…
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <SectionCard title="هویت و تماس" icon={<Building2 className="size-4" />}>
            <InfoRow label="متقاضی" value={detail.displayName} />
            <InfoRow label="موبایل حساب" value={detail.userPhone || "—"} mono />
            <InfoRow label="تماس درخواست" value={detail.contactPhone || "—"} mono />
            {registrationIdentity?.nationalId ? (
              <InfoRow label="کد ملی" value={registrationIdentity.nationalId} mono />
            ) : (
              <InfoRow label="کد ملی" value="ثبت نشده" />
            )}
            {registrationIdentity?.referralCode ? (
              <InfoRow label="کد معرف" value={registrationIdentity.referralCode} mono />
            ) : null}
            <div className="mt-3 space-y-2 rounded-xl border border-border/70 bg-muted/20 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12px] font-semibold text-foreground">
                  استعلام شاهکار (کد ملی × موبایل حساب)
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={
                    shahkarMutation.isPending ||
                    !registrationIdentity?.nationalId ||
                    !detail.userPhone
                  }
                  onClick={() => shahkarMutation.mutate()}
                >
                  {shahkarMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  استعلام
                </Button>
              </div>
              {!registrationIdentity?.nationalId || !detail.userPhone ? (
                <p className="text-[11px] text-muted-foreground">
                  برای استعلام، کد ملی درخواست و موبایل حساب لازم است.
                </p>
              ) : null}
              {shahkarResult ? (
                <div
                  className={cn(
                    "rounded-lg px-3 py-2 text-[12px]",
                    shahkarResult.matched
                      ? "bg-emerald-50 text-emerald-900"
                      : "bg-rose-50 text-rose-900",
                  )}
                >
                  <p className="font-semibold">
                    {shahkarResult.matched ? "مطابقت دارد" : "مطابقت ندارد"}
                  </p>
                  {shahkarResult.nationalId && shahkarResult.mobile ? (
                    <p className="mt-1 opacity-90" dir="ltr">
                      {shahkarResult.nationalId} · {shahkarResult.mobile}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
            {detail.whatsappPhone ? (
              <InfoRow label="واتساپ" value={detail.whatsappPhone} mono />
            ) : null}
            {detail.contactEmail ? (
              <InfoRow label="ایمیل" value={detail.contactEmail} mono />
            ) : null}
            {detail.description ? (
              <p className="mt-1 whitespace-pre-wrap rounded-xl bg-muted/40 px-3 py-2.5 text-[13px] leading-6 text-foreground/90">
                {detail.description}
              </p>
            ) : null}
          </SectionCard>

          <SectionCard title="موقعیت" icon={<MapPin className="size-4" />}>
            <InfoRow label="شهر / استان" value={locationLabel} />
            {(detail.address || detail.addressLine) ? (
              <InfoRow
                label="آدرس"
                value={detail.address || detail.addressLine || "—"}
              />
            ) : null}
            {detail.latitude != null && detail.longitude != null ? (
              <InfoRow
                label="مختصات"
                value={`${detail.latitude} ، ${detail.longitude}`}
                mono
              />
            ) : (
              <InfoRow label="نقشه" value="ثبت نشده" />
            )}
          </SectionCard>

          {kind === "SERVICE" ? (
            <>
              <SectionCard
                title="تخصص و مشخصات"
                icon={<Wrench className="size-4" />}
              >
                <InfoRow
                  label="دسته خدمات"
                  value={serviceCategoryLabel || "—"}
                />
                {specialtyRows.length > 0 ? (
                  specialtyRows.map((row) => (
                    <InfoRow key={row.label} label={row.label} value={row.value} />
                  ))
                ) : (
                  <p className="text-[12px] text-muted-foreground">
                    جزئیات تخصصی ثبت نشده است.
                  </p>
                )}
                {(detail.yearsOfExperience ?? kindPayload?.yearsOfExperience) !=
                null ? (
                  <InfoRow
                    label="سابقه"
                    value={`${detail.yearsOfExperience ?? kindPayload?.yearsOfExperience} سال`}
                  />
                ) : null}
              </SectionCard>

              <SectionCard title="محدوده خدمت" icon={<MapPin className="size-4" />}>
                <InfoRow
                  label="پوشش سراسری"
                  value={
                    Boolean(
                      detail.coverageNationwide ?? kindPayload?.coverageNationwide,
                    )
                      ? "بله"
                      : "خیر"
                  }
                />
                {coverageProvinceLabels ? (
                  <InfoRow label="استان‌های پوشش" value={coverageProvinceLabels} />
                ) : null}
                {(detail.coverageNotes || kindPayload?.coverageNotes) ? (
                  <InfoRow
                    label="یادداشت پوشش"
                    value={String(
                      detail.coverageNotes ?? kindPayload?.coverageNotes,
                    )}
                  />
                ) : null}
              </SectionCard>
            </>
          ) : (
            <SectionCard title="فعالیت" className="lg:col-span-2">
              {supplierRoles.length > 0 ? (
                <InfoRow label="زمینه فعالیت" value={labelRoles(supplierRoles)} />
              ) : null}
              {activityCategories.length > 0 ? (
                <InfoRow
                  label="دسته‌ها"
                  value={activityCategories.join("، ")}
                />
              ) : null}
              {scopes?.transactionTypes.length ? (
                <InfoRow
                  label="نوع معامله"
                  value={labelList(
                    scopes.transactionTypes,
                    ALL_SUPPLIER_TRANSACTION_TYPE_LABELS,
                  )}
                />
              ) : null}
              {scopes?.cooperationTypes.length ? (
                <InfoRow
                  label="نوع همکاری"
                  value={labelList(
                    scopes.cooperationTypes,
                    SUPPLIER_COOPERATION_TYPE_LABELS,
                  )}
                />
              ) : null}
              {scopes?.paymentTerms.length ? (
                <InfoRow
                  label="شرایط پرداخت"
                  value={labelList(
                    scopes.paymentTerms,
                    SUPPLIER_PAYMENT_TERM_LABELS,
                  )}
                />
              ) : null}
              <InfoRow
                label="پوشش سراسری"
                value={
                  Boolean(
                    detail.coverageNationwide ?? kindPayload?.coverageNationwide,
                  )
                    ? "بله"
                    : "خیر"
                }
              />
              <InfoRow
                label="صادرات"
                value={
                  Boolean(detail.coverageExport ?? kindPayload?.coverageExport)
                    ? "بله"
                    : "خیر"
                }
              />
              {(detail.coverageNotes || kindPayload?.coverageNotes) ? (
                <InfoRow
                  label="یادداشت پوشش"
                  value={String(
                    detail.coverageNotes ?? kindPayload?.coverageNotes,
                  )}
                />
              ) : null}
              {(detail.yearsOfExperience ?? kindPayload?.yearsOfExperience) !=
              null ? (
                <InfoRow
                  label="سابقه"
                  value={`${detail.yearsOfExperience ?? kindPayload?.yearsOfExperience} سال`}
                />
              ) : null}
            </SectionCard>
          )}

          {hasSocialLinks ? (
            <SectionCard title="شبکه‌های اجتماعی و لینک‌ها">
              {detail.websiteUrl ? (
                <InfoRow label="وب‌سایت" value={detail.websiteUrl} mono />
              ) : null}
              {detail.instagramUrl ? (
                <InfoRow label="اینستاگرام" value={detail.instagramUrl} mono />
              ) : null}
              {detail.telegramUrl ? (
                <InfoRow label="تلگرام" value={detail.telegramUrl} mono />
              ) : null}
            </SectionCard>
          ) : null}

          {interestTags.length > 0 ? (
            <SectionCard
              title="برچسب‌ها"
              className={hasSocialLinks ? undefined : "lg:col-span-2"}
            >
              <div className="flex flex-wrap gap-1.5">
                {interestTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-500/15"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </SectionCard>
          ) : null}

          <SectionCard title="تصاویر و ویدیو" className="lg:col-span-2">
            <AdminSupplierMediaPreview
              logoPath={detail.media?.logoUrl ?? detail.logoPath}
              coverPath={
                kind === "SERVICE"
                  ? null
                  : (detail.media?.coverUrl ?? detail.coverPath)
              }
              gallery={detail.media?.gallery}
              galleryPaths={detail.galleryPaths}
              video={detail.media?.video ?? detail.video}
              showCover={kind !== "SERVICE"}
              title={null}
            />
          </SectionCard>

          {documents.length > 0 ? (
            <SectionCard title={`مدارک (${documents.length})`} className="lg:col-span-2">
              <div className="grid gap-2 sm:grid-cols-2">
                {documents.map((doc) => (
                  <DocumentPreview key={doc.path} doc={doc} />
                ))}
              </div>
            </SectionCard>
          ) : null}

          {(() => {
            const linkedProfileId =
              kind === "SERVICE"
                ? (detail.serviceProfileId ??
                  detail.businessProfileId ??
                  detail.businessId ??
                  null)
                : (detail.businessId ?? detail.businessProfileId ?? null);
            if (linkedProfileId == null) return null;
            return (
              <SectionCard
                title={
                  kind === "SERVICE" ? "پروفایل خدمات مرتبط" : "کسب‌وکار مرتبط"
                }
              >
                <InfoRow
                  label={
                    kind === "SERVICE"
                      ? "شناسه پروفایل خدمات"
                      : "شناسه کسب‌وکار"
                  }
                  value={`#${linkedProfileId}`}
                />
                {kind === "SERVICE" && detail.status === "APPROVED" ? (
                  <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                    <p className="text-[12px] font-semibold text-amber-950">
                      حذف برای ثبت‌نام مجدد؟
                    </p>
                    <p className="text-[11px] leading-5 text-amber-900/90">
                      اگر لازم است متقاضی از اول دوباره درخواست بدهد، از صفحه
                      خدمات‌دهندگان پروفایل را حذف نرم کنید.
                    </p>
                    <Button
                      asChild
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8"
                    >
                      <Link
                        href={`/admin/service-profiles?detail=${linkedProfileId}`}
                      >
                        مدیریت و حذف خدمات‌دهنده
                      </Link>
                    </Button>
                  </div>
                ) : null}
                {kind !== "SERVICE" && detail.status === "APPROVED" ? (
                  <div className="mt-3 space-y-2">
                    {isBusinessKind(kind) ? (
                      <Button asChild type="button" className="h-10 w-full gap-1.5">
                        <Link
                          href={adminSupplierListingNewHref(
                            linkedProfileId,
                            kind,
                          )}
                        >
                          <PackagePlus className="size-4" />
                          {adminSupplierCatalogAddLabel(kind)}
                        </Link>
                      </Button>
                    ) : null}
                    <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                      <p className="text-[12px] font-semibold text-amber-950">
                        تأیید اشتباه این نوع؟
                      </p>
                      <p className="text-[11px] leading-5 text-amber-900/90">
                        اگر این درخواست با نوع اشتباه تأیید شده، از صفحه
                        کسب‌وکارها همان نوع را لغو کنید؛ برای حذف کامل
                        تأمین‌کننده هم همان‌جا حذف نرم بزنید.
                      </p>
                      <Button
                        asChild
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8"
                      >
                        <Link
                          href={`/admin/businesses?detail=${linkedProfileId}`}
                        >
                          مدیریت کسب‌وکار / لغو نوع / حذف
                        </Link>
                      </Button>
                    </div>
                  </div>
                ) : null}
              </SectionCard>
            );
          })()}

          {detail.rejectReason ? (
            <SectionCard title="یادداشت ادمین" className="lg:col-span-2">
              <div className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 text-[12px] text-orange-950">
                <p className="whitespace-pre-wrap opacity-90">{detail.rejectReason}</p>
              </div>
            </SectionCard>
          ) : null}
        </div>
      )}

      {detail.status === "PENDING" && !editing ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur">
          <div className="mx-auto max-w-5xl space-y-3 px-4 py-3" dir="rtl">
            <div>
              <p className="mb-2 text-[12px] font-semibold text-foreground">
                بخش‌های نیازمند اصلاح
              </p>
              <div className="flex flex-wrap gap-1.5">
                {correctionOptions.map((section) => {
                  const selected = correctionSections.includes(section.id);
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() =>
                        setCorrectionSections((prev) =>
                          prev.includes(section.id)
                            ? prev.filter((item) => item !== section.id)
                            : [...prev, section.id],
                        )
                      }
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 transition",
                        selected
                          ? "bg-orange-500/10 text-orange-800 ring-orange-500/25"
                          : "bg-muted/40 text-muted-foreground ring-border hover:bg-muted",
                      )}
                    >
                      {section.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <Textarea
              placeholder="توضیح اصلاحات برای متقاضی، یا دلیل رد کامل درخواست…"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={2}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                className="flex-1"
                onClick={() => submitReview("APPROVED")}
                disabled={reviewMutation.isPending}
              >
                {reviewMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                {kind === "SERVICE" ? "تأیید و ایجاد پروفایل خدمات" : "تأیید و ایجاد کسب‌وکار"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100"
                onClick={() => submitReview("CHANGES_REQUESTED")}
                disabled={reviewMutation.isPending}
              >
                <PencilLine className="size-4" />
                نیاز به اصلاح
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => submitReview("REJECTED")}
                disabled={reviewMutation.isPending}
              >
                <X className="size-4" />
                رد کامل
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

const SectionCard = ({
  title,
  icon,
  className,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) => (
  <section
    className={cn(
      "space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm",
      className,
    )}
  >
    <h2 className="flex items-center gap-2 border-b border-border/60 pb-2 text-sm font-bold">
      {icon}
      {title}
    </h2>
    <div className="space-y-2.5 text-sm">{children}</div>
  </section>
);

const InfoRow = ({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) => (
  <div className="flex items-start justify-between gap-3">
    <span className="shrink-0 text-[13px] text-muted-foreground">{label}</span>
    <span
      dir={mono ? "ltr" : undefined}
      className={cn(
        "max-w-[65%] text-end text-[13px] font-medium break-words",
        mono && "font-normal tracking-wide",
      )}
    >
      {value}
    </span>
  </div>
);

const DocumentPreview = ({ doc }: { doc: SupplierDocument }) => {
  const url = resolveStorageUrl(doc.url || doc.path);
  const name = doc.originalName || doc.path.split("/").pop() || "مدرک";
  const isImage = Boolean(
    doc.mimeType?.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(name),
  );

  return (
    <a
      href={url ?? undefined}
      target="_blank"
      rel="noreferrer"
      className="overflow-hidden rounded-xl border border-border bg-muted/30 transition hover:border-primary/30"
    >
      {isImage && url ? (
        <div className="relative h-48 w-full bg-muted/40">
          <Image src={url} alt={name} fill unoptimized className="object-contain" />
        </div>
      ) : null}
      <div className="flex items-center gap-2 p-2">
        {isImage ? null : (
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-background">
            <FileText className="size-5 text-muted-foreground" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
            <ExternalLink className="size-3" />
            باز کردن
          </p>
        </div>
      </div>
    </a>
  );
};

const EditPanel = ({
  kind,
  form,
  setForm,
  media,
  setMedia,
  initialVideo,
  provinces,
  cities,
  disabled = false,
  requiresHomeCity = true,
}: {
  kind: AdminMembershipKind;
  form: EditFormState;
  setForm: React.Dispatch<React.SetStateAction<EditFormState | null>>;
  media: MediaEditState;
  setMedia: React.Dispatch<React.SetStateAction<MediaEditState | null>>;
  initialVideo: ListingVideo | null;
  provinces: Array<{ id: number; name: string }>;
  cities: Array<{ id: number; name: string }>;
  disabled?: boolean;
  requiresHomeCity?: boolean;
}) => {
  const patch = (partial: Partial<EditFormState>) =>
    setForm((prev) => (prev ? { ...prev, ...partial } : prev));

  const patchMedia = (partial: Partial<MediaEditState>) =>
    setMedia((prev) => (prev ? { ...prev, ...partial } : prev));

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <h2 className="text-sm font-bold">ویرایش درخواست</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <AdminTextField
          label="نام نمایشی"
          value={form.displayName}
          onChange={(value) => patch({ displayName: value })}
        />
        <AdminTextField
          label="تماس"
          value={form.contactPhone}
          onChange={(value) => patch({ contactPhone: value })}
          dir="ltr"
        />
        <AdminTextField
          label="واتساپ"
          value={form.whatsappPhone}
          onChange={(value) => patch({ whatsappPhone: value })}
          dir="ltr"
        />
        <AdminTextField
          label="وب‌سایت"
          value={form.websiteUrl}
          onChange={(value) => patch({ websiteUrl: value })}
          dir="ltr"
        />
        <AdminTextField
          label="اینستاگرام"
          value={form.instagramUrl}
          onChange={(value) => patch({ instagramUrl: value })}
          dir="ltr"
        />
        <AdminTextField
          label="تلگرام"
          value={form.telegramUrl}
          onChange={(value) => patch({ telegramUrl: value })}
          dir="ltr"
        />
        <AdminSelectField
          label={requiresHomeCity ? "استان" : "استان (اختیاری)"}
          value={form.provinceId != null ? String(form.provinceId) : null}
          onChange={(value) =>
            patch({
              provinceId: value ? Number(value) : null,
              cityId: null,
            })
          }
          options={provinces.map((item) => ({
            value: String(item.id),
            label: item.name,
          }))}
        />
        <AdminSelectField
          label={requiresHomeCity ? "شهر" : "شهر (اختیاری)"}
          value={form.cityId != null ? String(form.cityId) : null}
          onChange={(value) =>
            patch({ cityId: value ? Number(value) : null })
          }
          options={cities.map((item) => ({
            value: String(item.id),
            label: item.name,
          }))}
          disabled={!form.provinceId}
        />
        <AdminTextField
          label="سابقه (سال)"
          value={form.yearsOfExperience}
          onChange={(value) => patch({ yearsOfExperience: value })}
          dir="ltr"
        />
        <AdminTextField
          label="برچسب‌ها (با ، جدا کنید)"
          value={form.interestTags}
          onChange={(value) => patch({ interestTags: value })}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">توضیحات</label>
        <Textarea
          value={form.description}
          onChange={(e) => patch({ description: e.target.value })}
          rows={4}
          disabled={disabled}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">آدرس</label>
        <Input
          value={form.address}
          onChange={(e) => patch({ address: e.target.value })}
          disabled={disabled}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">یادداشت پوشش</label>
        <Textarea
          value={form.coverageNotes}
          onChange={(e) => patch({ coverageNotes: e.target.value })}
          rows={2}
          disabled={disabled}
        />
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.coverageNationwide}
            onChange={(e) => patch({ coverageNationwide: e.target.checked })}
            disabled={disabled}
          />
          پوشش سراسری
        </label>
        {kind !== "SERVICE" ? (
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.coverageExport}
              onChange={(e) => patch({ coverageExport: e.target.checked })}
              disabled={disabled}
            />
            صادرات
          </label>
        ) : null}
      </div>

      {kind === "SERVICE" ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">دسته خدمات</p>
          <div className="flex flex-wrap gap-2">
            {CLIENT_SERVICE_CATEGORIES_PHASE0.map((id) => {
              const selected = form.serviceCategories.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    patch({
                      serviceCategories: selected
                        ? form.serviceCategories.filter((item) => item !== id)
                        : [...form.serviceCategories, id],
                    })
                  }
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition",
                    selected
                      ? "bg-primary/10 text-primary ring-primary/25"
                      : "bg-muted/40 text-muted-foreground ring-border",
                  )}
                >
                  {SERVICE_CATEGORY_CONFIG[id].shortLabelFa}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-4 border-t border-border pt-4">
        <h3 className="text-sm font-bold">لوگو و رسانه‌ها</h3>
        <div className={cn("grid gap-4", kind !== "SERVICE" && "sm:grid-cols-2")}>
          <LogoImagePicker
            value={media.logoFile}
            existingUrl={media.existingLogoPath}
            onChange={(file) => patchMedia({ logoFile: file })}
            onClearExisting={() => patchMedia({ existingLogoPath: null })}
            disabled={disabled}
            label="لوگو / تصویر پروفایل *"
            hint="لوگو الزامی است"
          />
          {kind !== "SERVICE" ? (
            <LogoImagePicker
              value={media.coverFile}
              existingUrl={media.existingCoverPath}
              onChange={(file) => patchMedia({ coverFile: file })}
              onClearExisting={() => patchMedia({ existingCoverPath: null })}
              disabled={disabled}
              label="کاور"
            />
          ) : null}
        </div>
        <ImageGalleryPicker
          title="گالری تصاویر"
          description={
            kind === "SERVICE"
              ? "عکس از تجهیزات، کار در مزرعه یا محل فعالیت — حداکثر ۱۲ تصویر"
              : "عکس از انبار، محصول یا محل فعالیت — حداکثر ۱۲ تصویر"
          }
          items={media.galleryItems}
          onChange={(items) => patchMedia({ galleryItems: items })}
          maxCount={12}
          disabled={disabled}
        />
        <ListingVideoUploader
          channel="general"
          title={form.displayName || "معرفی کسب‌وکار"}
          size="compact"
          disabled={disabled}
          initialVideo={initialVideo}
          onPublicIdChange={(publicId) =>
            patchMedia({ videoPublicId: publicId })
          }
          onBusyChange={(busy) => patchMedia({ videoBusy: busy })}
        />
      </div>
    </div>
  );
};
