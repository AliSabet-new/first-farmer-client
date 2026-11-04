"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { ConfirmProps } from "@/hooks/confirm/types";

export const useConfirm = ({
  title,
  description,
  onCancel,
  onConfirm,
}: ConfirmProps): {
  ConfirmDialog: () => React.ReactNode;
  confirm: () => Promise<unknown>;
} => {
  const [promise, setPromise] = useState<{
    resolve: (value: boolean) => void;
  } | null>(null);

  const confirm = () =>
    new Promise((resolve) => {
      setPromise({ resolve });
    });

  const handleClose = () => {
    setPromise(null);
  };
  const handleConfirm = () => {
    promise?.resolve(true);
    handleClose();
    onConfirm?.();
  };
  const handleCancel = () => {
    promise?.resolve(false);
    handleClose();
    onCancel?.();
  };

  const ConfirmDialog = () => (
    <Dialog
      open={promise !== null}
      onOpenChange={(open) => {
        if (!open) handleCancel();
      }}
    >
      <DialogContent
        dir="rtl"
        className="[&_[data-slot=dialog-close]]:start-auto [&_[data-slot=dialog-close]]:end-auto [&_[data-slot=dialog-close]]:top-4 [&_[data-slot=dialog-close]]:left-4 [&_[data-slot=dialog-close]]:right-auto"
      >
        <DialogHeader className="ps-0 pe-10 text-right sm:text-right">
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        <DialogFooter className="mt-4 flex-row-reverse gap-2 sm:flex-row-reverse">
          <Button variant="outline" onClick={handleCancel}>
            انصراف
          </Button>
          <Button onClick={handleConfirm}>تأیید</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return { confirm, ConfirmDialog };
};
