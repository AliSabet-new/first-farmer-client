"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  FileText,
  Loader2,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Input } from "@/components/ui/input";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  DocumentUploader,
  type DocumentItem,
} from "@/features/suppliers/apply/components/document-uploader.view";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import {
  useCreateServiceSpecialtyVerification,
  useServiceTrustSummary,
} from "@/features/trust/api/use-service-trust.api";
import {
  RequiredMark,
  SpecialtyFieldControl,
} from "@/features/trust/components/supplier-specialty-field-control.view";
import {
  buildServicePrefillShared,
  clearServiceSpecialtyDraft,
  computeServiceProfileProgress,
  readServiceSpecialtyDraft,
  writeServiceSpecialtyDraft,
  type ServiceSharedSpecialtyState,
} from "@/features/trust/service-specialty-form.shared";
import type { SpecialtyFieldDef } from "@/features/trust/trust.types";
import { TRUST_LEVEL, SERVICE_TRUST_LEVEL_LABELS } from "@/features/trust/trust.types";
import { PROFILE_SERVICE_PATH } from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import { Z_INDEX } from "@/constants";
import { nationalIdLiveMessage } from "@/lib/iran-national-id";
import { cn } from "@/lib/utils";

type Stage2StepId = "service" | "identity" | "documents" | "review";

const STAGE2_STEPS: Array<{ id: Stage2StepId; label: string }> = [
  { id: "service", label: "خدمات شما" },
  { id: "identity", label: "احراز هویت" },
  { id: "documents", label: "مدارک" },
  { id: "review", label: "بازبینی" },
];

const SERVICE_FIELDS: SpecialtyFieldDef[] = [
  {
    key: "about",
    label: "معرفی خدمات",
    type: "textarea",
    required: true,
    maxLength: 2000,
    placeholder: "مثلاً سم‌پاشی هوایی، برداشت با کمباین، نمونه‌برداری خاک",
    helperText: "خلاصه‌ای از کارهایی که انجام می‌دهید — در پروفایل عمومی نمایش داده می‌شود.",
  },
  {
    key: "equipmentNotes",
    label: "ناوگان / تجهیزات",
    type: "textarea",
    required: false,
    maxLength: 2000,
    placeholder: "مثلاً پهپاد DJI، کمباین ۵ متری",
    helperText: "اختیاری — ظرفیت عملیاتی، نه فروش کالا.",
  },
  {
    key: "licensesNotes",
    label: "مجوزها",
    type: "textarea",
    required: false,
    maxLength: 2000,
    placeholder: "پروانه بهره‌برداری، گواهی اپراتور پهپاد و...",
  },
];

const SectionCard = ({
  title,
  description,
  children,
  icon,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  icon?: ReactNode;
}) => (
  <section className="overflow-hidden rounded-3xl border border-emerald-100/80 bg-white shadow-sm shadow-emerald-950/5">
    <div className="border-b border-emerald-50 bg-linear-to-l from-emerald-50/80 to-white px-4 py-3.5">
      <div className="flex items-start gap-2.5">
        {icon ? <div className="mt-0.5 text-emerald-700">{icon}</div> : null}
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold text-emerald-950">{title}</h2>
          {description ? (
            <p className="mt-1 text-[12px] leading-6 text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
    </div>
    <div className="space-y-4 px-4 py-4">{children}</div>
  </section>
);

export const ServiceStage2CompletePageView = () => {
  const manageHref = PROFILE_SERVICE_PATH;
  const exit = useNavigateBack(manageHref);
  const { data: hub, isLoading: hubLoading } = useMyBusinessHub();
  const service = hub?.service ?? null;
  const tradeName = service?.name?.trim() || "خدمات‌دهنده";
  const { data: trust, isLoading: trustLoading } = useServiceTrustSummary();
  const { mutate: submit, isPending } = useCreateServiceSpecialtyVerification();

  const { stepIndex, currentStep, goToPreviousStep, goToNextStep } =
    useListingFormWizardStep(STAGE2_STEPS, { onExit: exit });

  const initialDraft = useMemo(() => readServiceSpecialtyDraft(), []);

  const [shared, setShared] = useState<ServiceSharedSpecialtyState>(() =>
    buildServicePrefillShared(trust, initialDraft),
  );

  useEffect(() => {
    if (!trust) return;
    setShared((prev) => {
      const next = buildServicePrefillShared(trust, readServiceSpecialtyDraft());
      if (prev.about.trim() && !next.about.trim()) {
        return { ...next, about: prev.about };
      }
      return next;
    });
  }, [trust]);

  const [nationalId, setNationalId] = useState(() => initialDraft?.nationalId ?? "");
  const [fatherName, setFatherName] = useState(() => initialDraft?.fatherName ?? "");
  const [referralCode, setReferralCode] = useState("");
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const persistDraft = (
    nextShared: ServiceSharedSpecialtyState,
    nextNationalId = nationalId,
    nextFatherName = fatherName,
    nextDocCount = documents.length,
  ) => {
    writeServiceSpecialtyDraft({
      ...nextShared,
      nationalId: nextNationalId,
      fatherName: nextFatherName,
      documentCount: nextDocCount,
    });
  };

  const progress = useMemo(
    () =>
      computeServiceProfileProgress({
        shared,
        nationalId,
        fatherName,
        documentCount: documents.length,
        reviewStatus: trust?.specialtyReviewStatus,
      }),
    [shared, nationalId, fatherName, documents.length, trust?.specialtyReviewStatus],
  );

  const categoryLabels = useMemo(() => {
    const categories = service?.categories ?? trust?.prefill?.categories ?? [];
    return categories
      .filter(isServiceCategoryPhase0)
      .map((id) => SERVICE_CATEGORY_CONFIG[id].labelFa);
  }, [service?.categories, trust?.prefill?.categories]);

  const locationLabel = useMemo(
    () => [service?.cityName, service?.provinceName].filter(Boolean).join("، "),
    [service?.cityName, service?.provinceName],
  );

  const yearsOfExperience =
    trust?.prefill?.shared?.yearsOfExperience ?? service?.yearsOfExperience ?? null;
  const coverageNotes =
    typeof trust?.prefill?.shared?.coverageNotes === "string"
      ? trust.prefill.shared.coverageNotes
      : service?.coverageNotes ?? null;

  const nationalIdError = nationalIdLiveMessage(nationalId);
  const fatherNameOk = fatherName.trim().length >= 2;
  const identityReady =
    !nationalIdError && nationalId.trim().length === 10 && fatherNameOk;
  const serviceReady = shared.about.trim().length >= 10;

  const canProceed =
    currentStep.id === "identity"
      ? identityReady
      : currentStep.id === "service"
        ? serviceReady
        : true;

  const setSharedField = (key: keyof ServiceSharedSpecialtyState, value: unknown) => {
    setShared((prev) => {
      const next = { ...prev, [key]: value } as ServiceSharedSpecialtyState;
      persistDraft(next);
      return next;
    });
  };

  const onNationalIdChange = (value: string) => {
    const next = value.replace(/\D/g, "").slice(0, 10);
    setNationalId(next);
    persistDraft(shared, next, fatherName, documents.length);
  };

  const onFatherNameChange = (value: string) => {
    setFatherName(value);
    persistDraft(shared, nationalId, value, documents.length);
  };

  const onDocumentsChange = (items: DocumentItem[]) => {
    setDocuments(items);
    persistDraft(shared, nationalId, fatherName, items.length);
  };

  const goNext = () => {
    if (!canProceed || isPending) return;
    if (stepIndex < STAGE2_STEPS.length - 1) {
      void goToNextStep(async () => canProceed);
      return;
    }
    handleSubmit();
  };

  const handleSubmit = () => {
    if (!identityReady || !serviceReady || isPending) return;
    const newDocs = documents
      .filter(
        (item): item is Extract<DocumentItem, { source: "new" }> => item.source === "new",
      )
      .map((item) => item.file);

    submit(
      {
        specialtyProfile: {
          about: shared.about.trim(),
          equipmentNotes: shared.equipmentNotes.trim(),
          licensesNotes: shared.licensesNotes.trim(),
        },
        nationalId: nationalId.trim(),
        fatherName: fatherName.trim(),
        referralCode: referralCode.trim() || undefined,
        documents: newDocs,
      },
      {
        onSuccess: () => {
          clearServiceSpecialtyDraft();
          setSubmitted(true);
        },
      },
    );
  };

  if (hubLoading || trustLoading) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-muted-foreground">پروفایل خدمات یافت نشد.</p>
        <Button asChild>
          <Link href={manageHref}>بازگشت</Link>
        </Button>
      </div>
    );
  }

  if ((trust?.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <BadgeCheck className="size-12 text-emerald-600" />
        <h1 className="text-lg font-bold">نشان تأییدشده فعال است</h1>
        <p className="text-sm text-muted-foreground">
          پروفایل «{tradeName}» هم‌اکنون در سطح {SERVICE_TRUST_LEVEL_LABELS[TRUST_LEVEL.VERIFIED]} است.
        </p>
        <Button asChild className="w-full">
          <Link href={manageHref}>مدیریت خدمات</Link>
        </Button>
      </div>
    );
  }

  if (trust?.specialtyReviewStatus === "PENDING" || submitted) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 pb-10 pt-6" dir="rtl">
        <button
          type="button"
          onClick={exit}
          className="mb-6 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </button>
        <div className="rounded-3xl border border-amber-200 bg-linear-to-b from-amber-50 to-white p-6 text-center shadow-sm">
          <CheckCircle2 className="mx-auto size-12 text-amber-600" />
          <h1 className="mt-4 text-lg font-bold text-amber-950">درخواست ارسال شد</h1>
          <p className="mt-2 text-sm leading-7 text-amber-900/80">
            اطلاعات برای بررسی نهایی به تیم اول کشاورز ارسال شد. پس از تأیید، نشان
            «خدمات‌دهنده تأییدشده» فعال می‌شود و درخواست‌های عمومی برای شما باز
            می‌شود.
          </p>
          <ol className="mt-5 space-y-2 text-right text-[12px] leading-6 text-amber-900/80">
            <li>۱. ادمین اطلاعات خدمات و هویت را بررسی می‌کند.</li>
            <li>۲. در صورت تأیید، نشان تأیید به پروفایل اختصاص می‌یابد.</li>
            <li>۳. دسترسی به درخواست‌های عمومی و ارسال پیشنهاد فعال می‌شود.</li>
          </ol>
          <Button asChild className="mt-6 w-full rounded-2xl">
            <Link href={manageHref}>بازگشت به خدمات من</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-[#f7faf8] pb-28" dir="rtl">
      <MobileFixedPageHeader
        title="ارتقای پروفایل خدمات‌دهنده"
        subtitle={`مرحله ${(stepIndex + 1).toLocaleString("fa-IR")} از ${STAGE2_STEPS.length.toLocaleString("fa-IR")} · ${currentStep.label} · ${progress.percent.toLocaleString("fa-IR")}٪`}
        onBack={() => void goToPreviousStep()}
        borderClassName="border-emerald-100/80"
        className="bg-white/95"
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
        <div className="space-y-2 px-4 pb-3">
          <div className="flex gap-1">
            {STAGE2_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  index <= stepIndex ? "bg-emerald-600" : "bg-emerald-100",
                )}
              />
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span
              className={cn(
                "font-medium",
                progress.statusTone === "rose"
                  ? "text-rose-700"
                  : progress.statusTone === "amber"
                    ? "text-amber-800"
                    : "text-emerald-700",
              )}
            >
              {progress.statusLabel}
            </span>
            <span className="font-bold tabular-nums text-emerald-800">
              {progress.percent.toLocaleString("fa-IR")}٪
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>

        <div className="space-y-4 px-4 pt-3">
          {trust?.specialtyRejectReason ? (
            <div className="rounded-2xl border border-orange-200 bg-orange-50 px-3.5 py-3 text-[12px] leading-6 text-orange-900">
              {trust.specialtyRejectReason}
            </div>
          ) : null}

          {currentStep.id === "service" ? (
            <>
              <div className="rounded-3xl border border-emerald-100 bg-white px-4 py-4 shadow-sm">
                <div className="flex items-start gap-2.5">
                  <BadgeCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[15px] font-bold">دریافت نشان تأیید</h2>
                    <p className="mt-1.5 text-[12px] leading-6 text-muted-foreground">
                      با تکمیل این فرم، نشان «خدمات‌دهنده تأییدشده» دریافت می‌کنید و
                      به درخواست‌های عمومی دسترسی پیدا می‌کنید.
                    </p>
                  </div>
                </div>
              </div>

              <SectionCard
                title="پروفایل فعلی شما"
                description="این اطلاعات از عضویت قبلی شما آمده — فقط موارد زیر را تکمیل یا اصلاح کنید."
                icon={<Wrench className="size-4" />}
              >
                <ul className="space-y-2.5 text-[13px] leading-6">
                  <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2">
                    <span className="text-muted-foreground">نام</span>
                    <span className="font-semibold">{tradeName}</span>
                  </li>
                  {categoryLabels.length > 0 ? (
                    <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2">
                      <span className="shrink-0 text-muted-foreground">نوع خدمت</span>
                      <span className="text-left font-semibold">{categoryLabels.join("، ")}</span>
                    </li>
                  ) : null}
                  {locationLabel ? (
                    <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2">
                      <span className="text-muted-foreground">محدوده</span>
                      <span className="font-semibold">{locationLabel}</span>
                    </li>
                  ) : null}
                  {yearsOfExperience != null && Number(yearsOfExperience) > 0 ? (
                    <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2">
                      <span className="text-muted-foreground">سابقه</span>
                      <span className="font-semibold">
                        {Number(yearsOfExperience).toLocaleString("fa-IR")} سال
                      </span>
                    </li>
                  ) : null}
                  {coverageNotes?.trim() ? (
                    <li className="flex items-start justify-between gap-3">
                      <span className="shrink-0 text-muted-foreground">پوشش</span>
                      <span className="text-left text-[12px] leading-5">{coverageNotes.trim()}</span>
                    </li>
                  ) : null}
                </ul>
              </SectionCard>

              <SectionCard
                title="تکمیل اطلاعات خدمات"
                icon={<FileText className="size-4" />}
              >
                {SERVICE_FIELDS.map((field) => (
                  <div key={field.key}>
                    <label className="text-sm font-medium">
                      {field.required ? <RequiredMark /> : null} {field.label}
                    </label>
                    {field.helperText ? (
                      <p className="mt-1 text-[11px] text-muted-foreground">{field.helperText}</p>
                    ) : null}
                    <SpecialtyFieldControl
                      field={field}
                      value={shared[field.key as keyof ServiceSharedSpecialtyState]}
                      onChange={(next) =>
                        setSharedField(field.key as keyof ServiceSharedSpecialtyState, next)
                      }
                      disabled={isPending}
                    />
                  </div>
                ))}
              </SectionCard>
            </>
          ) : null}

          {currentStep.id === "identity" ? (
            <SectionCard
              title="احراز هویت"
              description="برای دریافت نشان تأیید، لطفاً اطلاعات هویتی خود را تکمیل کنید. این اطلاعات فقط برای بررسی تیم اول کشاورز استفاده می‌شود."
              icon={<ShieldCheck className="size-4" />}
            >
              <div>
                <label className="text-sm font-medium">
                  <RequiredMark /> کد ملی
                </label>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  کد ملی خود را مطابق با اطلاعات هویتی وارد کنید.
                </p>
                <Input
                  className="mt-1.5 h-12 rounded-2xl"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="##########"
                  value={nationalId}
                  disabled={isPending}
                  onChange={(event) => onNationalIdChange(event.target.value)}
                />
                {nationalIdError ? (
                  <p className="mt-1.5 text-[12px] text-destructive">{nationalIdError}</p>
                ) : nationalId.length === 10 ? (
                  <p className="mt-1.5 text-[12px] text-emerald-700">کد ملی معتبر است</p>
                ) : null}
              </div>

              <div>
                <label className="text-sm font-medium">
                  <RequiredMark /> نام پدر
                </label>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  نام پدر خود را مطابق با مدارک هویتی وارد کنید.
                </p>
                <Input
                  className="mt-1.5 h-12 rounded-2xl"
                  value={fatherName}
                  disabled={isPending}
                  onChange={(event) => onFatherNameChange(event.target.value)}
                  placeholder="نام پدر"
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  کد معرف{" "}
                  <span className="text-[11px] font-normal text-muted-foreground">(اختیاری)</span>
                </label>
                <Input
                  className="mt-1.5 h-12 rounded-2xl"
                  dir="ltr"
                  value={referralCode}
                  disabled={isPending}
                  onChange={(event) => setReferralCode(event.target.value)}
                  placeholder="کد معرف"
                />
              </div>

              <div className="rounded-2xl bg-emerald-50/70 px-3.5 py-3 text-[11px] leading-6 text-emerald-900/80">
                اطلاعات این صفحه صرفاً برای بررسی هویت استفاده می‌شود و برای سایر
                کاربران نمایش داده نمی‌شود.
              </div>
            </SectionCard>
          ) : null}

          {currentStep.id === "documents" ? (
            <SectionCard
              title="مدارک و مستندات (اختیاری)"
              description="در صورت تمایل، مجوز فعالیت، بیمه‌نامه یا کارت ملی را بارگذاری کنید. هیچ مدرکی اجباری نیست."
              icon={<FileText className="size-4" />}
            >
              <DocumentUploader
                items={documents}
                onChange={onDocumentsChange}
                disabled={isPending}
                title="بارگذاری مدارک"
                description="کارت ملی، مجوز فعالیت، بیمه‌نامه — JPG، PNG و PDF"
              />
              <div className="rounded-2xl bg-muted/40 px-3.5 py-3 text-[11px] leading-6 text-muted-foreground">
                این مدارک فقط برای بررسی ادمین استفاده شده و بدون تأیید شما در پروفایل
                عمومی نمایش داده نخواهند شد.
              </div>
            </SectionCard>
          ) : null}

          {currentStep.id === "review" ? (
            <SectionCard
              title="بازبینی و ارسال"
              description="خلاصه را بررسی کنید. پس از ارسال، درخواست برای بررسی نهایی به ادمین می‌رود."
              icon={<CheckCircle2 className="size-4" />}
            >
              <ul className="space-y-3 text-[13px] leading-6">
                {categoryLabels.length > 0 ? (
                  <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                    <span className="text-muted-foreground">نوع خدمت</span>
                    <span className="text-left font-semibold">{categoryLabels.join("، ")}</span>
                  </li>
                ) : null}
                <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                  <span className="shrink-0 text-muted-foreground">معرفی خدمات</span>
                  <span className="line-clamp-3 text-left font-semibold">
                    {shared.about.trim() || "—"}
                  </span>
                </li>
                {shared.equipmentNotes.trim() ? (
                  <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                    <span className="shrink-0 text-muted-foreground">ناوگان</span>
                    <span className="line-clamp-2 text-left font-semibold">
                      {shared.equipmentNotes.trim()}
                    </span>
                  </li>
                ) : null}
                {shared.licensesNotes.trim() ? (
                  <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                    <span className="shrink-0 text-muted-foreground">مجوزها</span>
                    <span className="line-clamp-2 text-left font-semibold">
                      {shared.licensesNotes.trim()}
                    </span>
                  </li>
                ) : null}
                <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                  <span className="text-muted-foreground">کد ملی</span>
                  <span className="font-semibold" dir="ltr">
                    {nationalId || "—"}
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                  <span className="text-muted-foreground">نام پدر</span>
                  <span className="font-semibold">{fatherName.trim() || "—"}</span>
                </li>
                {referralCode.trim() ? (
                  <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                    <span className="text-muted-foreground">کد معرف</span>
                    <span className="font-semibold" dir="ltr">
                      {referralCode.trim()}
                    </span>
                  </li>
                ) : null}
                <li className="flex items-start justify-between gap-3">
                  <span className="text-muted-foreground">مدارک</span>
                  <span className="font-semibold">
                    {documents.length
                      ? `${documents.length.toLocaleString("fa-IR")} فایل`
                      : "بدون مدرک"}
                  </span>
                </li>
              </ul>
              <div className="rounded-2xl bg-emerald-50/70 px-3.5 py-3 text-[11px] leading-6 text-emerald-900/80">
                با ارسال فرم، اطلاعات خدمات و هویت برای بررسی نهایی تیم اول کشاورز
                ارسال می‌شود.
              </div>
            </SectionCard>
          ) : null}
        </div>
      </div>

      <div
        className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md border-t border-emerald-100 bg-white/95 px-4 py-3 backdrop-blur"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="flex gap-2">
          {stepIndex > 0 ? (
            <Button
              type="button"
              variant="outline"
              className="h-12 flex-1 rounded-2xl"
              onClick={() => void goToPreviousStep()}
              disabled={isPending}
            >
              <ArrowRight className="size-4" />
              قبلی
            </Button>
          ) : null}
          <Button
            type="button"
            className="h-12 flex-[1.4] rounded-2xl"
            onClick={goNext}
            disabled={!canProceed || isPending}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : stepIndex >= STAGE2_STEPS.length - 1 ? (
              "ارسال برای بررسی"
            ) : (
              <>
                ادامه
                <ArrowLeft className="size-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
