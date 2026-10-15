"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Search, User } from "lucide-react";
import { toast } from "sonner";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
import { SearchMultiSelect } from "@/components/search-multi-select";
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
import { adminApi } from "@/features/admin/api/admin.api";
import {
  AdminSelectField,
  AdminTextField,
} from "@/features/admin/components/admin-form-fields.view";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import {
  appendBusinessApplicationFields,
  appendSupplierMediaFiles,
} from "@/features/businesses/api/use-create-supplier-application.api";
import {
  BUSINESS_KIND_LABELS,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import {
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { IRAN_CENTER } from "@/features/map/map.utils";
import {
  useProductCategories,
  type ProductCategoryNode,
} from "@/features/products/create/api/use-product-categories.api";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import {
  createSupplierApplySchema,
  type SupplierApplyFormValues,
} from "@/features/suppliers/apply/api/create-supplier-application.schema";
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
  labelSupplierRole,
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_COOPERATION_TYPES,
  SUPPLIER_PAYMENT_TERM_LABELS,
  SUPPLIER_PAYMENT_TERMS,
} from "@/features/suppliers/apply/supplier-apply.constants";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { apiForm } from "@/lib/api-client";
import {
  isValidIranPhone,
  normalizeIranPhone,
  sanitizePhoneInput,
} from "@/lib/phone";

const collectLeafCategories = (
  nodes: ProductCategoryNode[],
): ProductCategoryNode[] => {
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

const COVERAGE_NATIONWIDE = "__nationwide__";
const COVERAGE_EXPORT = "__export__";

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

type AdminProvisionSupplierFormProps = {
  kind: BusinessKind;
  onSuccess: () => void;
};

const Section = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) => (
  <section className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      {hint ? (
        <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
    {children}
  </section>
);

export const AdminProvisionSupplierForm = ({
  kind,
  onSuccess,
}: AdminProvisionSupplierFormProps) => {
  const [platformOwned, setPlatformOwned] = useState(false);
  const [listingMode, setListingMode] = useState<"INQUIRY" | "BUY_LINK">("INQUIRY");
  const [supportPhone, setSupportPhone] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerFirstName, setOwnerFirstName] = useState("");
  const [ownerLastName, setOwnerLastName] = useState("");
  const [lookup, setLookup] = useState<PhoneLookup | null>(null);
  const [lookupPending, setLookupPending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const [videoBusy, setVideoBusy] = useState(false);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const {
    data: productCategoryTree = [],
    isLoading: productCategoriesLoading,
  } = useProductCategories("OWNER_PRODUCT", { enabled: kind === "PRODUCT" });

  const productRootCategories = productCategoryTree;
  const productLeafCategories = useMemo(
    () => collectLeafCategories(productCategoryTree),
    [productCategoryTree],
  );

  const productCategorySlugs = useMemo(
    () => new Set(productRootCategories.map((category) => category.slug)),
    [productRootCategories],
  );

  const resolver = useMemo(
    () =>
      zodResolver(
        createSupplierApplySchema(kind, { productCategorySlugs }),
      ) as Resolver<SupplierApplyFormValues>,
    [kind, productCategorySlugs],
  );

  const form = useForm<SupplierApplyFormValues>({
    resolver,
    defaultValues: {
      displayName: "",
      description: "",
      contactPhone: "",
      websiteUrl: "",
      instagramUrl: "",
      telegramUrl: "",
      whatsappPhone: "",
      provinceId: 0,
      cityId: 0,
      addressLine: "",
      latitude: IRAN_CENTER.latitude,
      longitude: IRAN_CENTER.longitude,
      supplierRoles: [],
      activityCategories: [],
      transactionTypes: [],
      cooperationTypes: [],
      paymentTerms: [],
      interestTags: [],
      specialtyProduct: "",
      coverageProvinceIds: [],
      coverageNationwide: true,
      coverageExport: false,
      yearsOfExperience: "",
      termsAccepted: true,
    },
    mode: "onChange",
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const latitude = form.watch("latitude");
  const longitude = form.watch("longitude");
  const coverageNationwide = form.watch("coverageNationwide");
  const coverageExport = form.watch("coverageExport");
  const coverageProvinceIds = form.watch("coverageProvinceIds");
  const { data: cities = [], isLoading: citiesLoading } = useCities(
    provinceId || null,
  );

  const kindLabel = BUSINESS_KIND_LABELS[kind];
  const alreadyActive = Boolean(lookup?.child);
  const searched = lookup !== null;
  const formLocked = submitting || (!platformOwned && (!searched || alreadyActive));

  const productOptions = useMemo(
    () =>
      productLeafCategories.map((category) => ({
        id: category.slug,
        label: category.name,
      })),
    [productLeafCategories],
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
    const fixedLabels = new Set(fixed.map((item) => item.label));
    const fromCatalog = productRootCategories
      .filter(
        (category) =>
          !fixedIds.has(category.slug) && !fixedLabels.has(category.name),
      )
      .map((category) => ({
        id: category.slug,
        label: category.name,
      }));

    return [...fixed, ...fromCatalog];
  }, [kind, productRootCategories]);

  const cooperationTypeOptions = useMemo(
    () =>
      SUPPLIER_COOPERATION_TYPES.map((id) => ({
        id,
        label: SUPPLIER_COOPERATION_TYPE_LABELS[id],
      })),
    [],
  );

  const paymentTermOptions = useMemo(
    () =>
      SUPPLIER_PAYMENT_TERMS.map((id) => ({
        id,
        label: SUPPLIER_PAYMENT_TERM_LABELS[id],
      })),
    [],
  );

  const coverageOptions = useMemo(
    () => [
      { id: COVERAGE_NATIONWIDE, label: "سراسر ایران" },
      { id: COVERAGE_EXPORT, label: "صادرات" },
      ...provinces.map((province) => ({
        id: String(province.id),
        label: province.name,
      })),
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

  const setCoverageValue = (selected: string[]) => {
    form.setValue(
      "coverageNationwide",
      selected.includes(COVERAGE_NATIONWIDE),
      { shouldValidate: true },
    );
    form.setValue("coverageExport", selected.includes(COVERAGE_EXPORT), {
      shouldValidate: true,
    });
    form.setValue(
      "coverageProvinceIds",
      selected
        .filter((id) => id !== COVERAGE_NATIONWIDE && id !== COVERAGE_EXPORT)
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0),
      { shouldValidate: true },
    );
  };

  const searchPhone = async () => {
    const phone = normalizeIranPhone(ownerPhone);
    if (!isValidIranPhone(phone)) {
      toast.error("شماره موبایل معتبر نیست");
      return;
    }
    setLookupPending(true);
    try {
      const response = await adminApi.get<PhoneLookup>(
        "business-applications/by-phone",
        {
          phone,
          kind,
        },
      );
      const data = response.data ?? { user: null, business: null, child: null };
      setLookup(data);
      form.setValue("contactPhone", phone, { shouldValidate: true });
      if (!form.getValues("displayName").trim()) {
        const fromUser = [data.user?.firstName, data.user?.lastName]
          .filter(Boolean)
          .join(" ")
          .trim();
        if (fromUser)
          form.setValue("displayName", fromUser, { shouldValidate: true });
      }
      if (data.user?.firstName) setOwnerFirstName(data.user.firstName);
      if (data.user?.lastName) setOwnerLastName(data.user.lastName);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "جستجو ناموفق بود");
    } finally {
      setLookupPending(false);
    }
  };

  const submitValues = async (values: SupplierApplyFormValues) => {
    const phone = normalizeIranPhone(ownerPhone);
    if (!platformOwned) {
      if (!isValidIranPhone(phone)) {
        toast.error("شماره موبایل معتبر نیست");
        return;
      }
      if (!searched) {
        toast.error("ابتدا شماره را جستجو کنید");
        return;
      }
      if (alreadyActive) {
        toast.error(`این شماره از قبل ${kindLabel} فعال دارد`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      if (!platformOwned) {
        formData.append("ownerPhone", phone);
        if (!lookup?.user) {
          if (ownerFirstName.trim())
            formData.append("ownerFirstName", ownerFirstName.trim());
          if (ownerLastName.trim())
            formData.append("ownerLastName", ownerLastName.trim());
        }
      }
      appendBusinessApplicationFields(formData, {
        kind,
        displayName: values.displayName,
        description: values.description || undefined,
        contactPhone: platformOwned ? "09120000000" : values.contactPhone || phone,
        websiteUrl: values.websiteUrl || undefined,
        instagramUrl: values.instagramUrl || undefined,
        telegramUrl: values.telegramUrl || undefined,
        whatsappPhone: values.whatsappPhone || undefined,
        cityId: values.cityId,
        address: values.addressLine || undefined,
        latitude: values.latitude ?? IRAN_CENTER.latitude,
        longitude: values.longitude ?? IRAN_CENTER.longitude,
        kindPayload: {
          schemaVersion: 1,
          roles: values.supplierRoles,
          activityCategories: values.activityCategories,
          cooperationTypes: values.cooperationTypes,
          paymentTerms: values.paymentTerms,
          coverageProvinceIds: values.coverageProvinceIds,
          coverageNationwide: values.coverageNationwide,
          coverageExport: values.coverageExport,
          yearsOfExperience: values.yearsOfExperience
            ? Number(values.yearsOfExperience)
            : null,
          interestTags:
            kind === "INPUTS" || kind === "EQUIPMENT"
              ? values.specialtyProduct?.trim()
                ? [values.specialtyProduct.trim()]
                : []
              : values.interestTags,
        },
        videoPublicId: videoPublicId || undefined,
      });
      if (!logoFile) {
        toast.error("لوگو الزامی است");
        return;
      }
      appendSupplierMediaFiles(formData, {
        logo: logoFile,
        gallery: galleryNewFiles(galleryItems),
      });
      if (platformOwned) {
        formData.delete("contactPhone");
        formData.append("listingMode", listingMode);
        const support = supportPhone.trim();
        if (support) {
          const normalized = normalizeIranPhone(support);
          if (!isValidIranPhone(normalized)) {
            toast.error("شماره پشتیبانی معتبر نیست");
            return;
          }
          formData.append("supportPhone", normalized);
        }
      }
      await apiForm.post(
        platformOwned
          ? "/admin/business-applications/provision-platform"
          : "/admin/business-applications/provision",
        { body: formData },
      );
      toast.success(
        platformOwned
          ? `${kindLabel} تحت مدیریت پلتفرم فعال شد`
          : `${kindLabel} برای این شماره فعال شد`,
      );
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ثبت ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
      <p className="text-sm text-muted-foreground">
        {platformOwned
          ? "این تأمین‌کننده بدون شماره ساخته می‌شود و تا زمان اتصال شماره، تحت مدیریت پلتفرم می‌ماند."
          : `همه جزئیات درخواست کاربر را اینجا پر کنید. با شماره موبایل، کاربر پیدا یا ساخته می‌شود و ${kindLabel} بلافاصله تأیید می‌شود.`}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant={platformOwned ? "outline" : "default"}
          onClick={() => {
            setPlatformOwned(false);
            if (form.getValues("contactPhone") === "09120000000") {
              form.setValue("contactPhone", "");
            }
          }}
        >
          با شماره
        </Button>
        <Button
          type="button"
          variant={platformOwned ? "default" : "outline"}
          onClick={() => {
            setPlatformOwned(true);
            if (!form.getValues("contactPhone").trim()) {
              form.setValue("contactPhone", "09120000000");
            }
          }}
        >
          بدون شماره
        </Button>
      </div>

      {platformOwned ? (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={listingMode === "INQUIRY" ? "default" : "outline"}
            onClick={() => setListingMode("INQUIRY")}
          >
            استعلام
          </Button>
          <Button
            type="button"
            variant={listingMode === "BUY_LINK" ? "default" : "outline"}
            onClick={() => setListingMode("BUY_LINK")}
          >
          لینک خرید
        </Button>
      </div>
      ) : null}

      {platformOwned ? (
        <AdminTextField
          label="شماره پشتیبانی"
          value={supportPhone}
          onChange={(value) => setSupportPhone(sanitizePhoneInput(value))}
          dir="ltr"
          placeholder="09123456789"
          disabled={formLocked}
        />
      ) : null}

      {platformOwned ? null : (
      <>
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <AdminTextField
            label="موبایل صاحب کسب‌وکار *"
            value={ownerPhone}
            onChange={(value) => {
              setOwnerPhone(sanitizePhoneInput(value));
              setLookup(null);
            }}
            dir="ltr"
            placeholder="09123456789"
          />
        </div>
        <Button
          type="button"
          className="mb-0.5 shrink-0"
          disabled={lookupPending || !ownerPhone.trim()}
          onClick={() => void searchPhone()}
        >
          {lookupPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : searched ? (
            <CheckCircle2 className="size-4" />
          ) : (
            <Search className="size-4" />
          )}
          <span className="mr-1.5">جستجو</span>
        </Button>
      </div>

      {searched ? (
        <div
          className={
            alreadyActive
              ? "flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
              : "flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700"
          }
        >
          <User className="size-4 shrink-0" />
          <span>
            {alreadyActive
              ? `این شماره از قبل ${kindLabel} فعال دارد`
              : lookup?.user
                ? `کاربر موجود — ${lookup.user.phone}`
                : "کاربر جدید ساخته می‌شود"}
          </span>
        </div>
      ) : (
        <p className="text-xs text-amber-700">
          برای فعال شدن فرم، ابتدا شماره را جستجو کنید
        </p>
      )}

      {searched && !lookup?.user && !alreadyActive ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <AdminTextField
            label="نام صاحب حساب"
            value={ownerFirstName}
            onChange={setOwnerFirstName}
          />
          <AdminTextField
            label="نام خانوادگی"
            value={ownerLastName}
            onChange={setOwnerLastName}
          />
        </div>
      ) : null}
      </>
      )}

      <Form {...form}>
        <fieldset disabled={formLocked} className="space-y-4">
          <Section title="معرفی کسب‌وکار">
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نام کسب‌وکار *</FormLabel>
                  <FormControl>
                    <Input placeholder="مثلاً بازرگانی سبز" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>معرفی کوتاه</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="توانمندی‌ها و مزیت‌های رقابتی"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <AdminSelectField
              label="استان *"
              value={provinceId ? String(provinceId) : null}
              onChange={(value) => {
                form.setValue("provinceId", Number(value) || 0, {
                  shouldValidate: true,
                });
                form.setValue("cityId", 0, { shouldValidate: true });
              }}
              options={provinces.map((province) => ({
                value: String(province.id),
                label: province.name,
              }))}
              isLoading={provincesLoading}
            />
            <AdminSelectField
              label="شهر *"
              value={cityId ? String(cityId) : null}
              onChange={(value) =>
                form.setValue("cityId", Number(value) || 0, {
                  shouldValidate: true,
                })
              }
              options={cities.map((city) => ({
                value: String(city.id),
                label: city.name,
              }))}
              isLoading={citiesLoading}
              disabled={!provinceId}
            />
            <FormField
              control={form.control}
              name="addressLine"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>آدرس دقیق</FormLabel>
                  <FormControl>
                    <Input placeholder="خیابان، کوچه، پلاک..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="latitude"
              render={() => (
                <FormItem>
                  <FormLabel>موقعیت روی نقشه</FormLabel>
                  <FormControl>
                    <ProductMapPicker
                      latitude={latitude}
                      longitude={longitude}
                      markerLabel="کسب‌وکار"
                      hideHeader
                      disabled={formLocked}
                      onChange={(coords) => {
                        if (!coords) return;
                        form.setValue("latitude", coords.latitude, {
                          shouldDirty: true,
                        });
                        form.setValue("longitude", coords.longitude, {
                          shouldDirty: true,
                        });
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {platformOwned ? null : (
              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>شماره تماس متقاضی *</FormLabel>
                    <FormControl>
                      <Input dir="ltr" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </Section>

          <Section title="حوزه و نوع فعالیت" hint="همان فیلدهای درخواست کاربر">
            <FormField
              control={form.control}
              name="supplierRoles"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <ChipSearchMultiSelect
                      label="زمینه فعالیت"
                      required
                      placeholder="انتخاب زمینه فعالیت"
                      hint="حداکثر ۲ مورد"
                      groups={roleGroups}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={formLocked}
                      maxItems={2}
                      resolveLabel={labelSupplierRole}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="activityCategories"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <ChipSearchMultiSelect
                      label="حوزه فعالیت"
                      required
                      placeholder="انتخاب دسته"
                      options={activityCategoryOptions}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={
                        formLocked ||
                        (kind === "PRODUCT" && productCategoriesLoading)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cooperationTypes"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <ChipSearchMultiSelect
                      label="نوع همکاری با خریداران"
                      required
                      placeholder="انتخاب نوع همکاری"
                      options={cooperationTypeOptions}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={formLocked}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentTerms"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <ChipSearchMultiSelect
                      label="شرایط پرداخت"
                      required
                      placeholder="انتخاب شرایط پرداخت"
                      options={paymentTermOptions}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={formLocked}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {kind === "PRODUCT" ? (
              <FormField
                control={form.control}
                name="interestTags"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <SearchMultiSelect
                        label="محصولات تخصصی قابل تامین"
                        hint="اختیاری — فقط دسته‌های نهایی محصولات"
                        placeholder="انتخاب محصولات"
                        searchPlaceholder="جستجوی محصول..."
                        options={productOptions}
                        value={field.value}
                        onChange={field.onChange}
                        allowCustom={false}
                        disabled={formLocked || productCategoriesLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <FormField
                control={form.control}
                name="specialtyProduct"
                render={({ field }) => {
                  const brandCopy =
                    kind === "EQUIPMENT"
                      ? SUPPLIER_APPLY_SPECIALTY_BRAND_COPY.EQUIPMENT
                      : SUPPLIER_APPLY_SPECIALTY_BRAND_COPY.INPUTS;
                  return (
                    <FormItem>
                      <FormLabel>{brandCopy.label}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          disabled={formLocked}
                          placeholder={brandCopy.placeholder}
                          maxLength={80}
                        />
                      </FormControl>
                      <p className="text-[11px] text-muted-foreground">
                        {brandCopy.hint}
                      </p>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            )}
            <FormField
              control={form.control}
              name="coverageProvinceIds"
              render={() => (
                <FormItem>
                  <FormControl>
                    <SearchMultiSelect
                      label="محدوده فعالیت"
                      required
                      placeholder="انتخاب محدوده فعالیت"
                      searchPlaceholder="جستجوی استان..."
                      options={coverageOptions}
                      value={coverageValue}
                      onChange={setCoverageValue}
                      allowCustom={false}
                      maxItems={40}
                      disabled={formLocked}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="yearsOfExperience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>سابقه فعالیت (سال)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="۵" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Section>

          <Section title="شبکه‌های اجتماعی" hint="همه موارد اختیاری‌اند">
            <FormField
              control={form.control}
              name="instagramUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>اینستاگرام</FormLabel>
                  <FormControl>
                    <Input dir="ltr" placeholder="@business" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="telegramUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>تلگرام</FormLabel>
                  <FormControl>
                    <Input dir="ltr" placeholder="@business" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="whatsappPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>واتساپ</FormLabel>
                  <FormControl>
                    <Input dir="ltr" placeholder="09..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="websiteUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>وب‌سایت</FormLabel>
                  <FormControl>
                    <Input dir="ltr" placeholder="https://" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Section>

          <Section title="تصاویر و ویدیو">
            <LogoImagePicker
              value={logoFile}
              existingUrl={null}
              onChange={setLogoFile}
              onClearExisting={() => undefined}
              disabled={formLocked}
              label="لوگو کسب‌وکار *"
              hint="لوگو الزامی است"
            />
            {!logoFile ? (
              <p className="text-[12px] text-destructive">لوگو الزامی است</p>
            ) : null}
            <ImageGalleryPicker
              title="گالری تصاویر"
              description="عکس از انبار، محصول یا محل فعالیت — حداکثر ۱۲ تصویر"
              items={galleryItems}
              onChange={setGalleryItems}
              maxCount={12}
              disabled={formLocked}
            />
            <div className="space-y-2">
              <p className="text-[13px] font-medium">ویدیوی معرفی</p>
              <ListingVideoUploader
                channel="general"
                title={form.getValues("displayName") || "معرفی تأمین‌کننده"}
                size="compact"
                disabled={formLocked}
                onPublicIdChange={setVideoPublicId}
                onBusyChange={setVideoBusy}
              />
            </div>
          </Section>
        </fieldset>
      </Form>

      <Button
        className="w-full"
        type="button"
        onClick={() => void form.handleSubmit(submitValues)()}
        disabled={formLocked || videoBusy}
      >
        {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
        تأیید و فعال‌سازی {kindLabel}
      </Button>
    </div>
  );
};
