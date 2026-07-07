"use client";

import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import { useHideConversation } from "@/features/chat/api/use-chat-actions.api";

type DeleteConversationDialogProps = {
  publicId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
};

export const DeleteConversationDialog = ({
  publicId,
  open,
  onOpenChange,
  onDeleted,
}: DeleteConversationDialogProps) => {
  const hide = useHideConversation();

  const handleConfirm = () => {
    hide.mutate(publicId, {
      onSuccess: () => {
        onOpenChange(false);
        onDeleted?.();
      },
      onError: () => {
        toast.error("حذف گفتگو انجام نشد، دوباره تلاش کنید");
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xs rounded-2xl" dir="rtl">
        <DialogHeader className="text-right">
          <DialogTitle className="text-base">حذف گفتگو</DialogTitle>
          <DialogDescription className="text-xs leading-6">
            این گفتگو فقط برای شما حذف می‌شود. در صورت دریافت پیام جدید، دوباره نمایش داده خواهد شد.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => onOpenChange(false)}
            disabled={hide.isPending}
          >
            انصراف
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="rounded-xl"
            onClick={handleConfirm}
            disabled={hide.isPending}
          >
            {hide.isPending ? "در حال حذف..." : "حذف"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
