"use client";

import { useState } from "react";
import Cropper from "react-easy-crop";
import type { Area, Point } from "react-easy-crop";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import "react-easy-crop/react-easy-crop.css";

export type AvatarCropModalProps = {
  className?: string;
  imageSrc: string | null;
  open: boolean;
  onCancel: () => void;
  onApply: (cropArea: Area) => void | Promise<void>;
};

export const AvatarCropModal = ({
  className,
  imageSrc,
  open,
  onCancel,
  onApply,
}: AvatarCropModalProps) => {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className={cn("max-w-xl p-4 sm:p-5", className)} showCloseButton>
        <DialogHeader className="text-right">
          <DialogTitle className="text-base">برش تصویر پروفایل</DialogTitle>
          <DialogDescription>
            ناحیه دلخواه را انتخاب کنید و سپس «اعمال برش» را بزنید.
          </DialogDescription>
        </DialogHeader>

        {imageSrc ? (
          <>
            <div className="relative h-80 w-full overflow-hidden rounded-lg bg-black/70">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                zoomWithScroll
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
              />
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="w-full accent-primary"
              aria-label="بزرگ‌نمایی"
            />
          </>
        ) : null}

        <DialogFooter className="sm:flex-row-reverse">
          <Button
            type="button"
            onClick={() => croppedAreaPixels && void onApply(croppedAreaPixels)}
            disabled={!croppedAreaPixels}
          >
            اعمال برش
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            انصراف
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
