"use client";

import { AlertTriangle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { useDeleteSupplierProduct } from "@/features/supplier-products/api/use-delete-supplier-product.api";

type SupplierListingDeleteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: number;
  listingTitle?: string | null;
  businessId: number;
  kind: BusinessKind;
  redirectOnSuccess?: boolean;
  onDeleted?: () => void;
};

export const SupplierListingDeleteDialog = ({
  open,
  onOpenChange,
  listingId,
  listingTitle,
  businessId,
  kind,
  redirectOnSuccess = false,
  onDeleted,
}: SupplierListingDeleteDialogProps) => {
  const noun = kind === "INPUTS" ? "نهاده" : "محصول";
  const deleteMutation = useDeleteSupplierProduct({
    kind,
    businessId,
    redirectOnSuccess,
  });

  const handleDelete = () => {
    deleteMutation.mutate(listingId, {
      onSuccess: () => {
        onOpenChange(false);
        onDeleted?.();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm gap-0 overflow-hidden p-0" dir="rtl">
        <div className="flex flex-col items-center px-6 pb-2 pt-8 text-center">
          <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" strokeWidth={1.75} />
          </span>
          <DialogHeader className="space-y-2 text-center sm:text-center">
            <DialogTitle className="text-base">حذف {noun}</DialogTitle>
            <DialogDescription className="text-sm leading-7">
              {listingTitle ? (
                <>
                  آیا از حذف{" "}
                  <span className="font-semibold text-foreground">«{listingTitle}»</span>{" "}
                  مطمئن هستید؟
                  <br />
                  پس از حذف، {noun} از کاتالوگ و سایت شما پاک می‌شود.
                </>
              ) : (
                <>آیا از حذف این {noun} مطمئن هستید؟ این عمل قابل بازگشت نیست.</>
              )}
            </DialogDescription>
          </DialogHeader>
        </div>

        <DialogFooter className="flex-col gap-2 border-t border-border bg-muted/20 p-4 sm:flex-col sm:space-x-0">
          <Button
            type="button"
            variant="destructive"
            className="w-full rounded-xl"
            disabled={deleteMutation.isPending}
            onClick={handleDelete}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال حذف...
              </>
            ) : (
              "بله، حذف شود"
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full rounded-xl"
            disabled={deleteMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
