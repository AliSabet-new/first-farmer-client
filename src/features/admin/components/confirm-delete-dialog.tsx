"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ConfirmDeleteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  isPending?: boolean;
  onConfirm: () => void;
};

export const ConfirmDeleteDialog = ({
  open,
  onOpenChange,
  title = "حذف رکورد",
  description = "آیا از حذف این مورد مطمئن هستید؟ این عملیات قابل بازگشت نیست.",
  isPending = false,
  onConfirm,
}: ConfirmDeleteDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent dir="rtl">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogFooter className="sm:justify-start">
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          انصراف
        </Button>
        <Button variant="destructive" onClick={onConfirm} disabled={isPending}>
          حذف
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
