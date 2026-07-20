"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useEquipmentDetail,
  useUpdateEquipmentOffering,
} from "@/features/equipment/api/use-equipment.api";
import {
  EQUIPMENT_KIND_LABELS,
  PRICING_BASIS_LABELS,
  type EquipmentPricingBasis,
} from "@/features/equipment/types";

type FormValues = {
  title: string;
  description: string;
  priceRate: string;
  pricingBasis: EquipmentPricingBasis;
  serviceRadiusKm: string;
  brand: string;
  model: string;
  includesOperator: boolean;
  isAvailable: boolean;
};

export type EquipmentEditPageViewProps = {
  equipmentId: number;
};

export const EquipmentEditPageView = ({ equipmentId }: EquipmentEditPageViewProps) => {
  const router = useRouter();
  const { data, isLoading, isError } = useEquipmentDetail(equipmentId);
  const updateMutation = useUpdateEquipmentOffering();

  const form = useForm<FormValues>({
    defaultValues: {
      title: "",
      description: "",
      priceRate: "",
      pricingBasis: "PER_HECTARE",
      serviceRadiusKm: "",
      brand: "",
      model: "",
      includesOperator: true,
      isAvailable: true,
    },
  });

  useEffect(() => {
    if (!data) return;
    form.reset({
      title: data.title,
      description: data.description ?? "",
      priceRate: String(data.priceRate ?? ""),
      pricingBasis: data.pricingBasis,
      serviceRadiusKm: data.serviceRadiusKm != null ? String(data.serviceRadiusKm) : "",
      brand: data.brand ?? "",
      model: data.model ?? "",
      includesOperator: data.includesOperator,
      isAvailable: data.isAvailable,
    });
  }, [data, form]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground">ماشین یافت نشد</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/equipment">بازگشت</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = form.handleSubmit((values) => {
    const formData = new FormData();
    formData.append("title", values.title.trim());
    formData.append("description", values.description.trim());
    formData.append("priceRate", values.priceRate);
    formData.append("pricingBasis", values.pricingBasis);
    if (values.serviceRadiusKm) formData.append("serviceRadiusKm", values.serviceRadiusKm);
    formData.append("brand", values.brand.trim());
    formData.append("model", values.model.trim());
    formData.append("includesOperator", String(values.includesOperator));
    formData.append("isAvailable", String(values.isAvailable));
    formData.append(
      "retainedImages",
      JSON.stringify((data.images ?? []).map((img) => img.path).filter(Boolean)),
    );

    updateMutation.mutate(
      { id: equipmentId, formData },
      {
        onSuccess: () => router.push(`/equipment/${equipmentId}`),
      },
    );
  });

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push(`/equipment/${equipmentId}`)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-[15px] font-bold">ویرایش ماشین</h1>
            <p className="text-[11px] text-muted-foreground">
              {EQUIPMENT_KIND_LABELS[data.equipmentKind]}
            </p>
          </div>
        </div>
      </header>

      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4 px-4 py-4">
          <FormField
            control={form.control}
            name="title"
            rules={{ required: "عنوان الزامی است", minLength: { value: 3, message: "حداقل ۳ کاراکتر" } }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>عنوان</FormLabel>
                <FormControl>
                  <Input {...field} />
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
                <FormLabel>توضیحات</FormLabel>
                <FormControl>
                  <Textarea rows={4} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="priceRate"
              rules={{ required: "قیمت الزامی است" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نرخ</FormLabel>
                  <FormControl>
                    <Input type="number" inputMode="decimal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pricingBasis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>مبنای قیمت</FormLabel>
                  <FormControl>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      {...field}
                    >
                      {Object.entries(PRICING_BASIS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="serviceRadiusKm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>شعاع پوشش (کیلومتر)</FormLabel>
                <FormControl>
                  <Input type="number" inputMode="decimal" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="brand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>برند</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="model"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>مدل</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="includesOperator"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-xl border p-3">
                <FormLabel className="m-0">با اپراتور</FormLabel>
                <FormControl>
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                    className="size-4"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="isAvailable"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-xl border p-3">
                <FormLabel className="m-0">آماده کار</FormLabel>
                <FormControl>
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                    className="size-4"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            ذخیره تغییرات
          </Button>
        </form>
      </Form>
    </div>
  );
};
