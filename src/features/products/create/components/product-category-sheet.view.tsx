"use client";

import { useEffect, useMemo, useState } from "react";
import { Tag } from "lucide-react";

import { MobileSearchListPanel, MobileSearchPickerRow } from "@/components/mobile-search-picker";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { ProductCategoryNode } from "@/features/products/create/api/use-product-categories.api";

type CategoryStep = "home" | "browse";

type ProductCategorySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: ProductCategoryNode[];
  value: number | null;
  onChange: (categoryId: number, label: string) => void;
  loading?: boolean;
  openToBrowse?: boolean;
};

const findCategoryPath = (
  nodes: ProductCategoryNode[],
  targetId: number,
  trail: ProductCategoryNode[] = [],
): ProductCategoryNode[] | null => {
  for (const node of nodes) {
    const nextTrail = [...trail, node];
    if (node.id === targetId) return nextTrail;
    const childPath = findCategoryPath(node.children, targetId, nextTrail);
    if (childPath) return childPath;
  }
  return null;
};

const collectLeafCategoriesWithPath = (
  nodes: ProductCategoryNode[],
  trail: ProductCategoryNode[] = [],
): Array<{ node: ProductCategoryNode; path: ProductCategoryNode[] }> => {
  const results: Array<{ node: ProductCategoryNode; path: ProductCategoryNode[] }> = [];

  for (const node of nodes) {
    const nextTrail = [...trail, node];
    if (node.children.length === 0) {
      results.push({ node, path: nextTrail });
      continue;
    }
    results.push(...collectLeafCategoriesWithPath(node.children, nextTrail));
  }

  return results;
};

export const ProductCategorySheet = ({
  open,
  onOpenChange,
  categories,
  value,
  onChange,
  loading = false,
  openToBrowse = false,
}: ProductCategorySheetProps) => {
  const [step, setStep] = useState<CategoryStep>("home");
  const [stack, setStack] = useState<ProductCategoryNode[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setStep("home");
      setStack([]);
      setSearchQuery("");
      return;
    }

    if (openToBrowse) {
      setStep("browse");
    }
  }, [open, openToBrowse]);

  const currentNodes = stack.length > 0 ? stack[stack.length - 1].children : categories;
  const isSearching = searchQuery.trim().length > 0;

  const leafCategories = useMemo(
    () => collectLeafCategoriesWithPath(categories),
    [categories],
  );

  const selectedPath = useMemo(() => {
    if (!value) return null;
    return findCategoryPath(categories, value);
  }, [categories, value]);

  const selectedLabel = selectedPath?.map((node) => node.name).join(" / ") ?? null;

  const options = isSearching
    ? leafCategories.map(({ node, path }) => ({
        id: node.id,
        label: path.map((item) => item.name).join(" / "),
      }))
    : currentNodes.map((node) => ({
        id: node.id,
        label: node.children.length > 0 ? `${node.name} ›` : node.name,
      }));

  const handleSelect = (option: { id: number | string; label: string }) => {
    if (isSearching) {
      const match = leafCategories.find(({ node }) => node.id === Number(option.id));
      if (!match) return;

      onChange(
        match.node.id,
        match.path.map((item) => item.name).join(" / "),
      );
      onOpenChange(false);
      return;
    }

    const node = currentNodes.find((item) => item.id === Number(option.id));
    if (!node) return;

    if (node.children.length > 0) {
      setStack((current) => [...current, node]);
      return;
    }

    onChange(node.id, [...stack, node].map((item) => item.name).join(" / "));
    onOpenChange(false);
  };

  const browseTitle =
    stack.length > 0 ? `انتخاب زیردسته — ${stack[stack.length - 1].name}` : "انتخاب دسته‌بندی";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        overlayClassName="z-[300]"
        hideCloseButton
        className={cn(
          "z-[310] mx-auto flex max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0 pb-2 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]",
          step === "browse" ? "h-[88vh] max-h-[88vh]" : "max-h-[85vh]",
        )}
      >
        <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        {step === "home" ? (
          <>
            <SheetHeader className="shrink-0 border-b border-border px-4 pb-3 pt-3 text-center">
              <SheetTitle className="text-base font-bold">دسته‌بندی</SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                دسته‌ای را انتخاب کنید که مورد شما در آن قرار می‌گیرد
              </SheetDescription>
            </SheetHeader>

            <div className="overflow-y-auto px-3 py-4 scrollbar-none">
              <MobileSearchPickerRow
                label="دسته‌بندی"
                value={selectedLabel}
                placeholder={loading ? "در حال بارگذاری..." : "انتخاب دسته‌بندی"}
                icon={<Tag className="h-5 w-5" />}
                isLoading={loading}
                onClick={() => setStep("browse")}
              />
            </div>
          </>
        ) : null}

        {step === "browse" ? (
          <MobileSearchListPanel
            title={browseTitle}
            autoFocusSearch={false}
            onBack={() => {
              if (stack.length > 0) {
                setStack((current) => current.slice(0, -1));
                return;
              }
              setStep("home");
            }}
            options={options}
            selectedId={value ?? undefined}
            searchPlaceholder="جستجوی دسته..."
            emptyText="دسته‌ای یافت نشد"
            isLoading={loading}
            loadingText="در حال بارگذاری دسته‌ها..."
            onSearchChange={setSearchQuery}
            onSelect={handleSelect}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
