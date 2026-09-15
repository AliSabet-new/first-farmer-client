"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { parseAsStringLiteral, useQueryState } from "nuqs";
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

import { Button } from "@/components/ui/button";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Input } from "@/components/ui/input";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  businessKindChildFromHub,
  resolveKindTradeName,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import {
  DocumentUploader,
  type DocumentItem,
} from "@/features/suppliers/apply/components/document-uploader.view";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import {
  useCreateSpecialtyVerification,
  useSupplierTrustSummary,
} from "@/features/trust/api/use-supplier-trust.api";
import {
  RequiredMark,
  SpecialtyFieldControl,
} from "@/features/trust/components/supplier-specialty-field-control.view";
import {
  buildPrefillByRole,
  buildPrefillShared,
  clearSpecialtyDraft,
  readSpecialtyDraft,
  type SharedSpecialtyState,
} from "@/features/trust/supplier-specialty-form.shared";
import type { SpecialtyFormStep } from "@/features/trust/trust.types";
import { TRUST_LEVEL, TRUST_LEVEL_LABELS } from "@/features/trust/trust.types";
import { Z_INDEX } from "@/constants";
import { nationalIdLiveMessage } from "@/lib/iran-national-id";
import { cn } from "@/lib/utils";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import {
  buildCategorySlugLabelMap,
  formatCatalogSlugLabels,
} from "@/features/businesses/utils/catalog-slug-label.utils";
import {
  PRODUCT_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";

type Stage2StepId = "specialty" | "identity" | "documents" | "review";

type Stage2Step = { id: Stage2StepId; label: string };

const STAGE2_STEPS: Stage2Step[] = [
  { id: "specialty", label: "اطلاعات تخصصی" },
  { id: "identity", label: "احراز هویت" },
  { id: "documents", label: "مدارک" },
  { id: "review", label: "بازبینی" },
];

const formatFieldDisplay = (
  field: SpecialtyFormStep["fields"][number],
  value: unknown,
): string | null => {
  if (value == null || value === "") return null;
  if (Array.isArray(value)) {
    const labels = value
      .map((item) => {
        if (typeof item !== "string") return null;
        const fromOptions = field.options?.find((option) => option.value === item)?.label;
        return (
          fromOptions ??
          PRODUCT_ACTIVITY_CATEGORY_LABELS[
            item as keyof typeof PRODUCT_ACTIVITY_CATEGORY_LABELS
          ] ??
          item
        );
      })
      .filter((item): item is string => Boolean(item));
    return labels.length > 0 ? labels.join("، ") : null;
  }
  if (typeof value === "number") return value.toLocaleString("fa-IR");
  const text = String(value).trim();
  if (!text) return null;
  const fromOptions = field.options?.find((option) => option.value === text)?.label;
  return fromOptions ?? text;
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
            <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
              {description}
            </p>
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
  const [kindParam] = useQueryState(
    "kind",
    parseAsStringLiteral(["PRODUCT", "INPUTS", "EQUIPMENT"]),
  );
  const kind = (kindParam ?? "PRODUCT") as BusinessKind;
  const manageHref = `/profile/business/${businessId}?kind=${kind}`;
  const exit = useNavigateBack(manageHref);
  const { data: hub, isLoading: businessLoading } = useMyBusinessHub(
    businessId > 0,
  );
  const shell = hub?.business?.id === businessId ? hub.business : null;
  const child = businessKindChildFromHub(hub, kind ?? "PRODUCT");
  const tradeName = resolveKindTradeName(child);
  const { data: trust, isLoading: trustLoading } = useSupplierTrustSummary(
    businessId,
    { kind },
  );
  const { mutate: submit, isPending } = useCreateSpecialtyVerification(
    businessId,
    kind,
  );

  const { data: productCategoryTree = [] } = useProductCategories("OWNER_PRODUCT", {
    enabled: kind === "PRODUCT",
  });
  const productLabelMap = useMemo(
    () => buildCategorySlugLabelMap(productCategoryTree),
    [productCategoryTree],
  );

  const { stepIndex, currentStep, goToPreviousStep, goToNextStep } =
    useListingFormWizardStep(STAGE2_STEPS, { onExit: exit });

  const roleSteps = useMemo(
    () =>
      (trust?.specialtyForm?.steps ?? []).filter(
        (step) => step.kind === "role",
      ),
    [trust?.specialtyForm?.steps],
  );

  const prefillShared = useMemo((): SharedSpecialtyState => {
    const draft = readSpecialtyDraft(businessId, kind);
    return buildPrefillShared(trust, child, draft?.shared);
  }, [trust, child, businessId, kind]);

  const shared = prefillShared;

  const prefillByRole = useMemo(() => {
    const draft = readSpecialtyDraft(businessId, kind);
    return buildPrefillByRole(trust, roleSteps, draft?.byRole);
  }, [trust, roleSteps, businessId, kind]);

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
  const identityReady =
    !nationalIdError && nationalId.trim().length === 10 && fatherNameOk;

  const canProceed =
    currentStep.id === "identity" ? identityReady : true;

  const productLabels = useMemo(() => {
    const raw =
      shared.mainProducts.length > 0
        ? shared.mainProducts
        : (child?.interestTags ?? []);
    return formatCatalogSlugLabels(raw, {
      limit: 20,
      labels: productLabelMap,
    });
  }, [shared.mainProducts, child?.interestTags, productLabelMap]);

  const activityLabels = useMemo(
    () =>
      formatCatalogSlugLabels(child?.activityCategories, {
        limit: 12,
        labels: productLabelMap,
      }),
    [child?.activityCategories, productLabelMap],
  );

  const reviewRoleRows = useMemo(() => {
    const rows: Array<{ label: string; value: string }> = [];
    for (const step of roleSteps) {
      if (!step.role) continue;
      for (const field of step.fields) {
        const display = formatFieldDisplay(
          field,
          byRole[step.role]?.[field.key],
        );
        if (!display) continue;
        rows.push({ label: field.label, value: display });
      }
    }
    return rows;
  }, [roleSteps, byRole]);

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
      .filter(
        (item): item is Extract<DocumentItem, { source: "new" }> =>
          item.source === "new",
      )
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
        onSuccess: () => {
          clearSpecialtyDraft(businessId, kind);
          setSubmitted(true);
        },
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

  if (!shell || businessId <= 0) {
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
          کسب‌وکار «{tradeName}» هم‌اکنون در سطح{" "}
          {TRUST_LEVEL_LABELS[TRUST_LEVEL.VERIFIED]} است.
        </p>
        <Button asChild className="w-full">
            <Link href={manageHref}>مدیریت کسب‌وکار</Link>
        </Button>
      </div>
    );
  }

  if (trust?.specialtyReviewStatus === "PENDING" || submitted) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 pb-10 pt-6"
        dir="rtl"
      >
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
          <h1 className="mt-4 text-lg font-bold text-amber-950">
            درخواست ارسال شد
          </h1>
          <p className="mt-2 text-sm leading-7 text-amber-900/80">
            اطلاعات تخصصی، احراز هویت و مدارک برای بررسی نهایی به ادمین ارسال
            شد. پس از تأیید، نشان «تأمین‌کننده تأییدشده» به پروفایل کسب‌وکار
            اختصاص داده می‌شود.
          </p>
          <ol className="mt-5 space-y-2 text-right text-[12px] leading-6 text-amber-900/80">
            <li>۱. ادمین اطلاعات تخصصی، هویتی و مدارک را بررسی می‌کند.</li>
            <li>۲. در صورت تأیید، نشان سبز به پروفایل اختصاص می‌یابد.</li>
            <li>
              ۳. شانس نمایش بهتر در جستجو و دریافت درخواست تأمین افزایش می‌یابد.
            </li>
          </ol>
          <Button asChild className="mt-6 w-full rounded-2xl">
            <Link href={manageHref}>
              بازگشت به مدیریت کسب‌وکار
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f7faf8] pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={trust?.specialtyForm?.title ?? "تکمیل اطلاعات تأمین‌کننده"}
        subtitle={`مرحله ${(stepIndex + 1).toLocaleString("fa-IR")} از ${STAGE2_STEPS.length.toLocaleString("fa-IR")} · ${currentStep.label}`}
        onBack={() => void goToPreviousStep()}
        borderClassName="border-emerald-100/80"
        className="bg-white/95"
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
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
                    <h2 className="text-[15px] font-bold">
                      ارتقای پروفایل تأمین‌کننده
                    </h2>
                    <p className="mt-1.5 text-[12px] leading-6 text-muted-foreground">
                      با تکمیل اطلاعات تخصصی، نشان «تأمین‌کننده تأییدشده» دریافت
                      کنید و در نتایج جستجو بالاتر دیده شوید.
                    </p>
                  </div>
                </div>
              </div>

              {roleSteps.length === 0 ? (
                <div className="rounded-2xl border bg-white p-4 text-sm leading-7 text-muted-foreground">
                  اطلاعات تکراری فرم عضویت (حوزه فعالیت، محصولات، پوشش جغرافیایی،
                  سابقه و شرایط همکاری) اینجا دوباره پرسیده نمی‌شود. فقط احراز
                  هویت و مدارک اختیاری باقی مانده — ادامه دهید.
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
                          {field.required ? <RequiredMark /> : null}{" "}
                          {field.label}
                          {field.unit ? (
                            <span className="mr-1 text-[11px] font-normal text-muted-foreground">
                              ({field.unit})
                            </span>
                          ) : null}
                        </label>
                        {field.helperText ? (
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {field.helperText}
                          </p>
                        ) : null}
                        <SpecialtyFieldControl
                          field={field}
                          value={
                            step.role
                              ? byRole[step.role]?.[field.key]
                              : undefined
                          }
                          onChange={(next) =>
                            step.role &&
                            setRoleField(step.role, field.key, next)
                          }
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
                  onChange={(event) =>
                    setNationalId(
                      event.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                />
                {nationalIdError ? (
                  <p className="mt-1.5 text-[12px] text-destructive">
                    {nationalIdError}
                  </p>
                ) : nationalId.length === 10 ? (
                  <p className="mt-1.5 text-[12px] text-emerald-700">
                    کد ملی معتبر است
                  </p>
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
                  کد معرف{" "}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    (اختیاری)
                  </span>
                </label>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  اگر توسط شخص یا مجموعه‌ای به اول کشاورز معرفی شده‌اید، کد معرف
                  را وارد کنید. در غیر این صورت این بخش را خالی بگذارید.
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
                اطلاعات این صفحه صرفاً برای بررسی هویت استفاده می‌شود و برای
                سایر کاربران نمایش داده نمی‌شود.
              </div>
            </SectionCard>
          ) : null}

          {currentStep.id === "documents" ? (
            <SectionCard
              title="مدارک و مستندات (اختیاری)"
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
                این مدارک فقط برای بررسی توسط ادمین استفاده شده و بدون تأیید شما
                در پروفایل عمومی نمایش داده نخواهند شد.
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
                  <span className="text-muted-foreground">زمینه فعالیت</span>
                  <span className="text-left font-semibold">
                    {roleSteps
                      .map((step) => step.title.replace("اطلاعات تخصصی ", ""))
                      .join("، ") || "—"}
                  </span>
                </li>
                {activityLabels.length > 0 ? (
                  <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                    <span className="shrink-0 text-muted-foreground">
                      حوزه فعالیت
                    </span>
                    <span className="text-left font-semibold">
                      {activityLabels.join("، ")}
                    </span>
                  </li>
                ) : null}
                {productLabels.length > 0 ? (
                  <li className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5">
                    <span className="shrink-0 text-muted-foreground">
                      {kind === "EQUIPMENT"
                        ? "تجهیزات"
                        : kind === "INPUTS"
                          ? "نهاده‌ها"
                          : "محصولات"}
                    </span>
                    <span className="text-left font-semibold">
                      {productLabels.join("، ")}
                    </span>
                  </li>
                ) : null}
                {reviewRoleRows.map((row) => (
                  <li
                    key={`${row.label}-${row.value}`}
                    className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5"
                  >
                    <span className="shrink-0 text-muted-foreground">
                      {row.label}
                    </span>
                    <span className="text-left font-semibold">{row.value}</span>
                  </li>
                ))}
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
                با ارسال فرم، اطلاعات تخصصی، هویتی و مدارک برای بررسی نهایی تیم
                اول کشاورز ارسال می‌شود.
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
