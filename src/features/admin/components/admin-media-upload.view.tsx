"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiForm } from "@/lib/api-client";

export const AdminMediaUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("یک تصویر انتخاب کنید.");
      const formData = new FormData();
      formData.append("image", file);
      const response = await apiForm.post<{ data?: string }>("/admin/platform-settings/media", { body: formData });
      const link = typeof response.data === "string" ? response.data.trim() : "";
      if (!link) throw new Error("لینک تصویر برنگشت.");
      return link;
    },
    onSuccess: (link) => {
      setUrl(link);
      setFile(null);
      toast.success("لینک تصویر آماده است.");
    },
    onError: (error: Error) => toast.error(error.message || "آپلود تصویر انجام نشد"),
  });

  const copyLink = async () => {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    toast.success("لینک کپی شد.");
  };

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div>
        <h3 className="font-medium">آپلود تصویر</h3>
        <p className="text-sm text-muted-foreground">تصویر را بفرستید و فقط لینک عمومی آن را بگیرید.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-[220px_1fr] lg:items-end">
        <DropZone value={file} onChange={setFile} label="تصویر" accept="image/jpeg,image/png,image/webp,image/gif" previewHeight="h-40" />
        <Button type="button" disabled={!file || uploadMutation.isPending} onClick={() => uploadMutation.mutate()}>
          {uploadMutation.isPending ? "در حال آپلود..." : "دریافت لینک"}
        </Button>
      </div>
      {url ? (
        <div className="space-y-2">
          <Label>لینک تصویر</Label>
          <div className="flex gap-2">
            <Input value={url} readOnly dir="ltr" onFocus={(event) => event.currentTarget.select()} />
            <Button type="button" variant="outline" onClick={() => void copyLink()}>
              کپی
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
