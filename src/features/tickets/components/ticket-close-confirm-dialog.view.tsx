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

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending?: boolean;
  onConfirm: () => void;
};

export const TicketCloseConfirmDialog = ({
  open,
  onOpenChange,
  isPending = false,
  onConfirm,
}: Props) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent dir="rtl" className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>بستن تیکت</DialogTitle>
        <DialogDescription>
          با بستن تیکت، گفتگو پایان می‌یابد و دیگر امکان ارسال پیام جدید وجود ندارد. در صورت نیاز
          می‌توانید تیکت جدید ثبت کنید.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter className="gap-2 sm:justify-start">
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
          انصراف
        </Button>
        <Button onClick={onConfirm} disabled={isPending}>
          {isPending ? "در حال بستن..." : "بله، بستن تیکت"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
