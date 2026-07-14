"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, ChevronRight, Loader2, MapPin, Smartphone } from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useCreateSupplierApplication } from "@/features/businesses/api/use-create-supplier-application.api";
import { useMySupplierApplication } from "@/features/businesses/api/use-my-supplier-application.api";
import { useUpdateSupplierApplication } from "@/features/businesses/api/use-update-supplier-application.api";
import { SUPPLIER_APPLICATION_STATUS_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { profileDisplayName } from "@/features/profile/profile.utils";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import {
  SUPPLIER_APPLY_STEP_FIELDS,
  SUPPLIER_APPLY_STEPS,
  supplierApplySchema,
  type SupplierApplyFormValues,
} from "@/features/suppliers/apply/api/create-supplier-application.schema";
import {
  DocumentUploader,
  type DocumentItem,
} from "@/features/suppliers/apply/components/document-uploader.view";
import { cn } from "@/lib/utils";

export const SupplierApplyPageView = () => {
  const router = useRouter();
  const { data: profile, isLoading: profileLoading, isError: profileError } = useProfile();
  const isAuthenticated = Boolean(profile?.id);
  const { data: existing, isLoading: existingLoading } = useMySupplierApplication(isAuthenticated);
  const { mutate: createApplication, isPending: isCreating } = useCreateSupplierApplication();
  const { mutate: updateApplication, isPending: isUpdating } = useUpdateSupplierApplication();
  const isPending = isCreating || isUpdating;

  const [stepIndex, setStepIndex] = useState(0);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const currentStep = SUPPLIER_APPLY_STEPS[stepIndex];

  const form = useForm<SupplierApplyFormValues>({
    resolver: zodResolver(supplierApplySchema) as Resolver<SupplierApplyFormValues>,
    defaultValues: {
      description: "",
      contactPhone: "",
      provinceId: 0,
      cityId: 0,
      capacityNotes: "",
      coverageNotes: "",
      interestTagsText: "",
    },
    mode: "onChange",
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  useEffect(() => {
    if (existing || prefilled) return;
    if (!profile?.phone) return;
    form.setValue("contactPhone", profile.phone, { shouldValidate: true });
  }, [existing, form, prefilled, profile?.phone]);

  useEffect(() => {
    if (!existing || prefilled || existing.status !== "REJECTED") return;
    form.reset({
      description: existing.description ?? "",
      contactPhone: existing.contactPhone,
      provinceId: existing.provinceId ?? 0,
      cityId: existing.cityId ?? 0,
      capacityNotes: existing.capacityNotes ?? "",
      coverageNotes: existing.coverageNotes ?? "",
      interestTagsText: (existing.interestTags ?? []).join("، "),
    });
    setDocuments(
      (existing.documents ?? []).map((doc) => ({
        source: "existing" as const,
        path: doc.path,
        name: doc.originalName || doc.path.split("/").pop() || "مدرک",
        url: doc.url,
      })),
    );
    setPrefilled(true);
  }, [existing, form, prefilled]);

  const provinceLabel = useMemo(
    () => provinces.find((p) => p.id === provinceId)?.name ?? null,
    [provinces, provinceId],
  );
  const cityLabel = useMemo(
    () => cities.find((c) => c.id === cityId)?.name ?? null,
    [cities, cityId],
  );
  const locationLabel =
    provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : provinceLabel;

  const validateCurrentStep = async () => {
    if (currentStep.id === "documents") {
      if (documents.length < 1) {
        setDocumentsError("حداقل یک مدرک بارگذاری کنید");
        return false;
      }
      setDocumentsError(null);
      return true;
    }
    if (currentStep.id === "review") return true;

    const fields = SUPPLIER_APPLY_STEP_FIELDS[currentStep.id as keyof typeof SUPPLIER_APPLY_STEP_FIELDS];
    if (!fields) return true;
    return form.trigger(fields);
  };

  const goNext = async () => {
    const valid = await validateCurrentStep();
    if (!valid) return;
    setStepIndex((current) => Math.min(current + 1, SUPPLIER_APPLY_STEPS.length - 1));
  };

  const goBack = () => {
    setStepIndex((current) => Math.max(current - 1, 0));
  };

  const buildPayload = (values: SupplierApplyFormValues) => {
    const interestTags = values.interestTagsText
      ? values.interestTagsText
          .split(/[،,]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const newFiles = documents
      .filter((d): d is Extract<DocumentItem, { source: "new" }> => d.source === "new")
      .map((d) => d.file);

    const keptDocumentPaths = documents
      .filter((d): d is Extract<DocumentItem, { source: "existing" }> => d.source === "existing")
      .map((d) => d.path);

    return {
      description: values.description,
      contactPhone: values.contactPhone,
      provinceId: values.provinceId,
      cityId: values.cityId,
      capacityNotes: values.capacityNotes,
      coverageNotes: values.coverageNotes,
      interestTags,
      documents: newFiles,
      keptDocumentPaths,
    };
  };

  const handleSubmit = form.handleSubmit((values) => {
    const payload = buildPayload(values);
    if (editMode && existing) {
      updateApplication(payload, {
        onSuccess: () => router.push("/profile/business"),
      });
      return;
    }
    createApplication(payload, {
      onSuccess: () => router.push("/profile/business"),
    });
  });

  useEffect(() => {
    if (profileLoading) return;
    if (!isAuthenticated || profileError) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent("/suppliers/apply")}`;
    }
  }, [isAuthenticated, profileError, profileLoading]);

  if (profileLoading || !isAuthenticated || (isAuthenticated && existingLoading)) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (existing && !editMode && existing.status === "PENDING") {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/30 px-4 py-6" dir="rtl">
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/profile/business")}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <ChevronRight className="size-5" />
          </button>
          <div>
            <h1 className="text-base font-bold">درخواست تأمین‌کننده</h1>
            <p className="text-xs text-muted-foreground">وضعیت درخواست شما</p>
          </div>
        </header>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">وضعیت</span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              {SUPPLIER_APPLICATION_STATUS_LABELS[existing.status]}
            </span>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">متقاضی</p>
            <p className="mt-1 font-semibold">{profileDisplayName(profile) || existing.displayName}</p>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            درخواست شما در صف بررسی است. تا زمان تأیید نمی‌توانید درخواست دیگری ثبت کنید. پس از تأیید،
            کسب‌وکار و محصولات شما در بخش «تأمین‌کننده» فعال می‌شود.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/profile/business">رفتن به پنل تأمین‌کننده</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (existing?.status === "APPROVED" && !editMode) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/30 px-4 py-6" dir="rtl">
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/profile/business")}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <ChevronRight className="size-5" />
          </button>
          <div>
            <h1 className="text-base font-bold">تأمین‌کننده هستید</h1>
            <p className="text-xs text-muted-foreground">درخواست عضویت شما قبلاً تأیید شده است</p>
          </div>
        </header>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <p className="text-sm leading-6 text-muted-foreground">
            مدیریت کسب‌وکار و محصولات از پنل تأمین‌کننده انجام می‌شود. در حال حاضر امکان ثبت درخواست
            عضویت دوباره وجود ندارد.
          </p>
          <Button asChild className="w-full">
            <Link href="/profile/business">رفتن به پنل تأمین‌کننده</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (existing?.status === "REJECTED" && !editMode) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/30 px-4 py-6" dir="rtl">
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/profile/business")}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <ChevronRight className="size-5" />
          </button>
          <div>
            <h1 className="text-base font-bold">درخواست رد شده</h1>
            <p className="text-xs text-muted-foreground">می‌توانید اطلاعات را اصلاح و دوباره ارسال کنید</p>
          </div>
        </header>

        <div className="space-y-4 rounded-2xl border border-rose-200 bg-rose-50/50 p-5">
          <p className="text-sm font-medium text-rose-700">دلیل رد:</p>
          <p className="text-sm leading-6 text-rose-800">
            {existing.rejectReason || "دلیلی ثبت نشده است."}
          </p>
          <Button className="w-full" onClick={() => setEditMode(true)}>
            ویرایش و ارسال مجدد
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/profile/business">بازگشت به پنل</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => (stepIndex > 0 ? goBack() : router.back())}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-bold">
              {editMode ? "ویرایش درخواست" : "ثبت‌نام تأمین‌کننده"}
            </h1>
            <p className="text-xs text-muted-foreground">{currentStep.label}</p>
          </div>
        </div>
        <div className="flex gap-1 px-4 pb-3">
          {SUPPLIER_APPLY_STEPS.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                index <= stepIndex ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
      </header>

      <Form {...form}>
        <form onSubmit={handleSubmit} className="pb-28">
          <div className="space-y-4 px-4 py-5">
            {currentStep.id === "identity" ? (
              <>
                <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
                  <p className="text-xs text-muted-foreground">متقاضی</p>
                  <p className="mt-1 font-semibold">{profileDisplayName(profile)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    درخواست با هویت حساب کاربری شما ثبت می‌شود
                  </p>
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>معرفی کوتاه (اختیاری)</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="مثلاً کشاورز گندم و جو در منطقه…" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <MobileSearchPickerRow
                  label="موقعیت"
                  value={locationLabel}
                  placeholder="انتخاب استان و شهر"
                  icon={<MapPin className="h-5 w-5" />}
                  isLoading={provincesLoading}
                  onClick={() => setLocationSheetOpen(true)}
                />
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شماره تماس</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Smartphone className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input className="pr-10" placeholder="09xxxxxxxxx" dir="ltr" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            {currentStep.id === "supply" ? (
              <>
                <FormField
                  control={form.control}
                  name="capacityNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ظرفیت تأمین</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="حجم و نوع محصولات قابل تأمین" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="coverageNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>پوشش جغرافیایی</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="مناطق تحت پوشش ارسال" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="interestTagsText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>حوزه‌های فعالیت (اختیاری)</FormLabel>
                      <FormControl>
                        <Input placeholder="گندم، برنج، ..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            {currentStep.id === "documents" ? (
              <DocumentUploader
                items={documents}
                onChange={setDocuments}
                disabled={isPending}
                error={documentsError}
              />
            ) : null}

            {currentStep.id === "review" ? (
              <div className="space-y-3 rounded-xl border border-border bg-card p-4 text-sm">
                <ReviewRow label="متقاضی" value={profileDisplayName(profile)} />
                <ReviewRow label="موقعیت" value={locationLabel ?? "—"} />
                <ReviewRow label="تماس" value={form.getValues("contactPhone")} />
                <ReviewRow label="مدارک" value={`${documents.length} فایل`} />
              </div>
            ) : null}
          </div>

          <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
            <div className="mx-auto flex max-w-md gap-2">
              {stepIndex < SUPPLIER_APPLY_STEPS.length - 1 ? (
                <Button type="button" className="flex-1" onClick={goNext}>
                  مرحله بعد
                  <ArrowLeft className="size-4" />
                </Button>
              ) : (
                <Button type="submit" className="flex-1" disabled={isPending}>
                  {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                  {editMode ? "ارسال مجدد" : "ثبت درخواست"}
                </Button>
              )}
              {stepIndex > 0 && stepIndex < SUPPLIER_APPLY_STEPS.length - 1 ? (
                <Button type="button" variant="outline" onClick={goBack}>
                  <ArrowRight className="size-4" />
                </Button>
              ) : null}
            </div>
          </footer>
        </form>
      </Form>

      <ProductLocationSheet
        open={locationSheetOpen}
        onOpenChange={setLocationSheetOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        onProvinceChange={(id) => {
          form.setValue("provinceId", id ?? 0, { shouldValidate: true });
          form.setValue("cityId", 0);
        }}
        onCityChange={(id) => form.setValue("cityId", id ?? 0, { shouldValidate: true })}
      />
    </div>
  );
};

const ReviewRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-3">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-left font-medium">{value}</span>
  </div>
);
