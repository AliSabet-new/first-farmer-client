"use client";

import { useMemo, useState, type ReactNode } from "react";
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
} from "lucide-react";

import { TagChipInput } from "@/components/tag-chip-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessById } from "@/features/businesses/api/use-my-business.api";
import {
  DocumentUploader,
  type DocumentItem,
} from "@/features/suppliers/apply/components/document-uploader.view";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import {
  useCreateSpecialtyVerification,
  useSupplierTrustSummary,
} from "@/features/trust/api/use-supplier-trust.api";
import type { SpecialtyFieldDef, SpecialtyFormStep } from "@/features/trust/trust.types";
import { TRUST_LEVEL, TRUST_LEVEL_LABELS } from "@/features/trust/trust.types";
import { Z_INDEX } from "@/constants";
import { nationalIdLiveMessage } from "@/lib/iran-national-id";
import { cn } from "@/lib/utils";

const STAGE2_STEPS = [
  { id: "specialty", label: "اطلاعات تخصصی" },
  { id: "identity", label: "احراز هویت" },
  { id: "documents", label: "مدارک" },
  { id: "review", label: "بازبینی" },
] as const;

type SharedSpecialtyState = {
  about: string;
  mainProducts: string[];
  yearsOfExperience?: number;
  facilityNotes?: string;
};

const SHARED_SPECIALTY_FIELDS: SpecialtyFieldDef[] = [
  {
    key: "about",
    label: "معرفی تخصصی کسب‌وکار",
    type: "textarea",
    placeholder: "توانایی‌ها، مزیت رقابتی و حوزه تخصصی خود را توضیح دهید",
    helperText: "این متن در تب «درباره ما» نمایش داده می‌شود.",
  },
  {
    key: "mainProducts",
    label: "محصولات اصلی",
    type: "tags",
    placeholder: "مثلاً گندم، جو، کود اوره",
    helperText: "در صورت خالی بودن از محصولات مرحله اول استفاده می‌شود.",
  },
  {
    key: "yearsOfExperience",
    label: "سابقه فعالیت",
    type: "number",
    unit: "سال",
    placeholder: "۵",
  },
  {
    key: "facilityNotes",
    label: "امکانات و زیرساخت",
    type: "textarea",
    placeholder: "انبار، سردخانه، ناوگان حمل، خط بسته‌بندی و...",
    helperText: "اختیاری — به خریداران کمک می‌کند ظرفیت شما را بهتر بشناسند.",
  },
];


const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
};

const RequiredMark = () => (
  <span className="text-destructive" aria-hidden>
    *
  </span>
);

const FieldControl = ({
  field,
  value,
  onChange,
  disabled,
}: {
  field: SpecialtyFieldDef;
  value: unknown;
  onChange: (next: unknown) => void;
  disabled?: boolean;
}) => {
  if (field.type === "textarea") {
    return (
      <Textarea
        className="mt-1.5 min-h-24 rounded-2xl"
        rows={4}
        placeholder={field.placeholder}
        disabled={disabled}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  if (field.type === "number") {
    return (
      <Input
        className="mt-1.5 h-12 rounded-2xl"
        type="number"
        inputMode="numeric"
        min={0}
        max={80}
        placeholder={field.placeholder}
        disabled={disabled}
        value={value == null || value === "" ? "" : String(value)}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
      />
    );
  }
  if (field.type === "tags" || field.type === "multi_select") {
    return (
      <div className="mt-1.5">
        <TagChipInput
          value={asStringArray(value)}
          onChange={onChange}
          suggestions={(field.options ?? []).map((option) => option.value)}
          placeholder={field.placeholder || "افزودن…"}
          disabled={disabled}
        />
      </div>
    );
  }
  if (field.type === "select") {
    return (
      <select
        className="mt-1.5 flex h-12 w-full rounded-2xl border border-input bg-background px-3.5 text-sm"
        disabled={disabled}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">انتخاب کنید</option>
        {(field.options ?? []).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
  return (
    <Input
      className="mt-1.5 h-12 rounded-2xl"
      type="text"
      placeholder={field.placeholder}
      disabled={disabled}
      value={value == null ? "" : String(value)}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};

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

type SupplierStage2CompletePageViewProps = {
  businessId: number;
};

export const SupplierStage2CompletePageView = ({
  businessId,
}: SupplierStage2CompletePageViewProps) => {
  const manageHref = `/profile/business/${businessId}`;
  const exit = useNavigateBack(manageHref);
  const { data: business, isLoading: businessLoading } = useMyBusinessById(businessId);
  const { data: trust, isLoading: trustLoading } = useSupplierTrustSummary(businessId);
  const { mutate: submit, isPending } = useCreateSpecialtyVerification(businessId);

  const {
    stepIndex,
    currentStep,
    goToPreviousStep,
    goToNextStep,
  } = useListingFormWizardStep(STAGE2_STEPS, { onExit: exit });

  const roleSteps = useMemo(
    () => (trust?.specialtyForm?.steps ?? []).filter((step) => step.kind === "role"),
    [trust?.specialtyForm?.steps],
  );

  const prefillShared = useMemo((): SharedSpecialtyState => {
    const profile = trust?.prefill?.specialtyProfile;
    return {
      about:
        typeof profile?.shared?.about === "string"
          ? profile.shared.about
          : (business?.description ?? ""),
      mainProducts: asStringArray(profile?.shared?.mainProducts ?? business?.interestTags),
      yearsOfExperience:
        typeof profile?.shared?.yearsOfExperience === "number"
          ? profile.shared.yearsOfExperience
          : business?.yearsOfExperience ?? undefined,
      facilityNotes:
        typeof profile?.shared?.facilityNotes === "string"
          ? profile.shared.facilityNotes
          : undefined,
    };
  }, [trust, business]);

  const [sharedOverride, setSharedOverride] = useState<SharedSpecialtyState | null>(null);
  const shared = sharedOverride ?? prefillShared;

  const prefillByRole = useMemo(() => {
    const profile = trust?.prefill?.specialtyProfile;
    const nextByRole: Record<string, Record<string, unknown>> = {};
    for (const step of roleSteps) {
      if (!step.role) continue;
      nextByRole[step.role] = { ...(profile?.byRole?.[step.role] ?? {}) };
    }
    return nextByRole;
  }, [trust, roleSteps]);

  const [byRoleOverride, setByRoleOverride] = useState<Record<
    string,
    Record<string, unknown>
  > | null>(null);
  const byRole = byRoleOverride ?? prefillByRole;
  const [nationalId, setNationalId] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const nationalIdError = nationalIdLiveMessage(nationalId);
  const fatherNameOk = fatherName.trim().length >= 2;
  const identityReady = !nationalIdError && nationalId.trim().length === 10 && fatherNameOk;

  const canProceed =
    currentStep.id === "specialty"
      ? true
      : currentStep.id === "identity"
        ? identityReady
        : true;

  const setSharedField = (key: keyof SharedSpecialtyState, value: unknown) => {
    setSharedOverride((prev) => ({
      ...(prev ?? prefillShared),
      [key]: value,
    }));
  };

  const specialtyCompletion = useMemo(() => {
    let filled = 0;
    let total = 0;

    for (const field of SHARED_SPECIALTY_FIELDS) {
      total += 1;
      const value = shared[field.key as keyof SharedSpecialtyState];
      if (field.type === "tags") {
        if (asStringArray(value).length > 0) filled += 1;
      } else if (field.type === "number") {
        if (typeof value === "number" && value > 0) filled += 1;
      } else if (typeof value === "string" && value.trim().length > 0) {
        filled += 1;
      }
    }

    for (const step of roleSteps) {
      if (!step.role) continue;
      for (const field of step.fields) {
        total += 1;
        const value = byRole[step.role]?.[field.key];
        if (Array.isArray(value) ? value.length > 0 : value != null && String(value).trim() !== "") {
          filled += 1;
        }
      }
    }

    return total > 0 ? Math.round((filled / total) * 100) : 0;
  }, [shared, byRole, roleSteps]);

  const setRoleField = (role: string, key: string, value: unknown) => {
    setByRoleOverride((prev) => {
      const base = prev ?? prefillByRole;
      return {
        ...base,
        [role]: {
          ...(base[role] ?? {}),
          [key]: value,
        },
      };
    });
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
    if (!identityReady || isPending) return;
    const newDocs = documents
      .filter((item): item is Extract<DocumentItem, { source: "new" }> => item.source === "new")
      .map((item) => item.file);

    submit(
      {
        specialtyProfile: { shared, byRole },
        nationalId: nationalId.trim(),
        fatherName: fatherName.trim(),
        referralCode: referralCode.trim() || undefined,
        documents: newDocs,
      },
      {
        onSuccess: () => setSubmitted(true),
      },
    );
  };

  if (businessLoading || trustLoading) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!business || businessId <= 0) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-muted-foreground">کسب‌وکار یافت نشد.</p>
        <Button asChild>
          <Link href="/profile/business">بازگشت</Link>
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
          کسب‌وکار «{business.name}» هم‌اکنون در سطح {TRUST_LEVEL_LABELS[TRUST_LEVEL.VERIFIED]} است.
        </p>
        <Button asChild className="w-full">
          <Link href={`/profile/business/${businessId}`}>مدیریت کسب‌وکار</Link>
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
            اطلاعات تخصصی، احراز هویت و مدارک برای بررسی نهایی به ادمین ارسال شد. پس از تأیید، نشان
            «تأمین‌کننده تأییدشده» به پروفایل کسب‌وکار اختصاص داده می‌شود.
          </p>
          <ol className="mt-5 space-y-2 text-right text-[12px] leading-6 text-amber-900/80">
            <li>۱. ادمین اطلاعات تخصصی، هویتی و مدارک را بررسی می‌کند.</li>
            <li>۲. در صورت تأیید، نشان سبز به پروفایل اختصاص می‌یابد.</li>
            <li>۳. شانس نمایش بهتر در جستجو و دریافت درخواست تأمین افزایش می‌یابد.</li>
          </ol>
          <Button asChild className="mt-6 w-full rounded-2xl">
            <Link href={`/profile/business/${businessId}`}>بازگشت به مدیریت کسب‌وکار</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-[#f7faf8] pb-28" dir="rtl">
      <header
        className="fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md border-b border-emerald-100/80 bg-white/95 backdrop-blur"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => void goToPreviousStep()}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-[15px] font-bold text-emerald-950">تکمیل اطلاعات تأمین‌کننده</h1>
            <p className="text-[11px] text-muted-foreground">
              مرحله {(stepIndex + 1).toLocaleString("fa-IR")} از{" "}
              {STAGE2_STEPS.length.toLocaleString("fa-IR")} · {currentStep.label}
            </p>
          </div>
        </div>
        <div className="flex gap-1 px-4 pb-3">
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
      </header>
      <div className="h-21" aria-hidden />

      <div className="space-y-4 px-4 pt-3">
        {trust?.specialtyRejectReason ? (
          <div className="rounded-2xl border border-orange-200 bg-orange-50 px-3.5 py-3 text-[12px] leading-6 text-orange-900">
            {trust.specialtyRejectReason}
          </div>
        ) : null}

        {currentStep.id === "specialty" ? (
          <>
            <div className="rounded-3xl border border-emerald-100 bg-white px-4 py-4 shadow-sm">
              <div className="flex items-start gap-2.5">
                <BadgeCheck className="mt-0.5 size-5 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-bold">ارتقای پروفایل تأمین‌کننده</h2>
                  <p className="mt-1.5 text-[12px] leading-6 text-muted-foreground">
                    با تکمیل اطلاعات تخصصی، نشان «تأمین‌کننده تأییدشده» دریافت کنید و در نتایج جستجو
                    بالاتر دیده شوید.
                  </p>
                  <div className="mt-3">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-emerald-800">پیشرفت تکمیل</span>
                      <span className="font-bold tabular-nums text-emerald-700">
                        {specialtyCompletion.toLocaleString("fa-IR")}٪
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full rounded-full bg-linear-to-l from-emerald-500 to-emerald-600 transition-all duration-500"
                        style={{ width: `${specialtyCompletion}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <SectionCard
              title="اطلاعات عمومی کسب‌وکار"
              description="این اطلاعات در پروفایل عمومی شما نمایش داده می‌شود."
              icon={<FileText className="size-4" />}
            >
              {SHARED_SPECIALTY_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="text-sm font-medium">
                    {field.label}
                    {field.unit ? (
                      <span className="mr-1 text-[11px] font-normal text-muted-foreground">
                        ({field.unit})
                      </span>
                    ) : null}
                  </label>
                  {field.helperText ? (
                    <p className="mt-1 text-[11px] text-muted-foreground">{field.helperText}</p>
                  ) : null}
                  <FieldControl
                    field={field}
                    value={shared[field.key as keyof SharedSpecialtyState]}
                    onChange={(next) => setSharedField(field.key as keyof SharedSpecialtyState, next)}
                    disabled={isPending}
                  />
                </div>
              ))}
            </SectionCard>

            {roleSteps.length === 0 ? (
              <div className="rounded-2xl border bg-white p-4 text-sm text-muted-foreground">
                زمینه فعالیتی برای این کسب‌وکار ثبت نشده است.
              </div>
            ) : (
              roleSteps.map((step: SpecialtyFormStep) => (
                <SectionCard
                  key={step.id}
                  title={step.title}
                  description={step.description}
                  icon={<FileText className="size-4" />}
                >
                  {step.fields.map((field) => (
                    <div key={field.key}>
                      <label className="text-sm font-medium">
                        {field.required ? <RequiredMark /> : null} {field.label}
                        {field.unit ? (
                          <span className="mr-1 text-[11px] font-normal text-muted-foreground">
                            ({field.unit})
                          </span>
                        ) : null}
                      </label>
                      {field.helperText ? (
                        <p className="mt-1 text-[11px] text-muted-foreground">{field.helperText}</p>
                      ) : null}
                      <FieldControl
                        field={field}
                        value={step.role ? byRole[step.role]?.[field.key] : undefined}
                        onChange={(next) => step.role && setRoleField(step.role, field.key, next)}
                        disabled={isPending}
                      />
                    </div>
                  ))}
                </SectionCard>
              ))
            )}
          </>
        ) : null}

        {currentStep.id === "identity" ? (
          <SectionCard
            title="احراز هویت"
            description="برای دریافت نشان «تأمین‌کننده تأییدشده»، لطفاً اطلاعات هویتی خود را تکمیل کنید. این اطلاعات فقط برای بررسی تیم اول کشاورز استفاده می‌شود."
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
                onChange={(event) => setNationalId(event.target.value.replace(/\D/g, "").slice(0, 10))}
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
                onChange={(event) => setFatherName(event.target.value)}
                placeholder="نام پدر"
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                کد معرف <span className="text-[11px] font-normal text-muted-foreground">(اختیاری)</span>
              </label>
              <p className="mt-1 text-[11px] text-muted-foreground">
                اگر توسط شخص یا مجموعه‌ای به اول کشاورز معرفی شده‌اید، کد معرف را وارد کنید. در غیر این صورت
                این بخش را خالی بگذارید.
              </p>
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
              اطلاعات این صفحه صرفاً برای بررسی هویت استفاده می‌شود و برای سایر کاربران نمایش داده نمی‌شود.
            </div>
          </SectionCard>
        ) : null}

        {currentStep.id === "documents" ? (
          <SectionCard
            title="مدارک و مستندات"
            description="در صورت تمایل، مدارک، مجوزها یا گواهی‌های مرتبط با فعالیت خود را بارگذاری کنید. هیچ مدرکی اجباری نیست."
            icon={<FileText className="size-4" />}
          >
            <DocumentUploader
              items={documents}
              onChange={setDocuments}
              disabled={isPending}
              title="بارگذاری مدارک"
              description="جواز کسب، کارت بازرگانی، پروانه بهره‌برداری، گواهی‌ها و سایر مدارک — فرمت‌های JPG، PNG و PDF · چند فایل"
            />
            <div className="rounded-2xl bg-muted/40 px-3.5 py-3 text-[11px] leading-6 text-muted-foreground">
              این مدارک فقط برای بررسی توسط ادمین استفاده شده و بدون تأیید شما در پروفایل عمومی نمایش داده
              نخواهند شد.
            </div>
          </SectionCard>
        ) : null}

        {currentStep.id === "review" ? (
          <SectionCard
            title="بازبینی و ارسال"
            description="خلاصه اطلاعات را بررسی کنید. پس از ارسال، درخواست برای بررسی نهایی به ادمین می‌رود و در صورت تأیید، نشان تأمین‌کننده تأییدشده اختصاص داده می‌شود."
            icon={<CheckCircle2 className="size-4" />}
          >
            <ul className="space-y-3 text-[13px] leading-6">
              <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                <span className="text-muted-foreground">پیشرفت تخصصی</span>
                <span className="font-semibold tabular-nums">
                  {specialtyCompletion.toLocaleString("fa-IR")}٪
                </span>
              </li>
              <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                <span className="text-muted-foreground">زمینه فعالیت</span>
                <span className="text-left font-semibold">
                  {roleSteps.map((step) => step.title.replace("اطلاعات تخصصی ", "")).join("، ") || "—"}
                </span>
              </li>
              {shared.about.trim() ? (
                <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                  <span className="shrink-0 text-muted-foreground">معرفی</span>
                  <span className="line-clamp-2 text-left font-medium">{shared.about}</span>
                </li>
              ) : null}
              {shared.mainProducts.length > 0 ? (
                <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                  <span className="shrink-0 text-muted-foreground">محصولات</span>
                  <span className="text-left font-semibold">{shared.mainProducts.join("، ")}</span>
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
                <span className="font-semibold">{fatherName || "—"}</span>
              </li>
              {referralCode.trim() ? (
                <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                  <span className="text-muted-foreground">کد معرف</span>
                  <span className="font-semibold" dir="ltr">
                    {referralCode}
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
              با ارسال فرم، اطلاعات تخصصی، هویتی و مدارک برای بررسی نهایی تیم اول کشاورز ارسال می‌شود.
            </div>
          </SectionCard>
        ) : null}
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
