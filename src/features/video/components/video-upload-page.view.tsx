"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronRight, VideoOff } from "lucide-react";
import { toast } from "sonner";

import { BottomNavigationPlus } from "@/components/bottom-navigation-plus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserVideoUploadSetting } from "@/features/video/api/use-user-video-upload-setting.api";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";

export const VideoUploadPageView = () => {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [isReady, setIsReady] = useState(false);
  const { enabled, isLoading } = useUserVideoUploadSetting();

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push("/videos")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 text-center text-sm font-semibold">
            بارگذاری ویدیو
          </h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>
      </header>

      {isLoading ? (
        <div className="space-y-4 px-4 py-5">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="aspect-video w-full rounded-xl" />
        </div>
      ) : !enabled ? (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <VideoOff className="size-12 text-muted-foreground" />
          <p className="text-base font-bold text-foreground">بارگذاری ویدیو غیرفعال است</p>
          <p className="text-sm text-muted-foreground">
            این بخش فعلاً توسط مدیریت غیرفعال شده است. لطفاً بعداً دوباره سر بزنید.
          </p>
          <Button variant="outline" className="mt-2" onClick={() => router.push("/videos")}>
            بازگشت به ویدیوها
          </Button>
        </div>
      ) : (
        <div className="space-y-5 px-4 py-5">
          <div className="space-y-2">
            <label htmlFor="video-title" className="text-sm font-bold">
              عنوان ویدیو
            </label>
            <Input
              id="video-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="مثلاً: آموزش کاشت گندم"
              maxLength={255}
            />
          </div>

          <ListingVideoUploader
            channel="general"
            title={title}
            onReady={() => {
              setIsReady(true);
              toast.success("ویدیو با موفقیت بارگذاری شد");
            }}
          />

          {isReady ? (
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
              <CheckCircle2 className="mx-auto mb-2 size-8 text-primary" />
              <p className="text-sm font-semibold text-foreground">
                ویدیو دریافت شد و منتظر تأیید مدیریت است
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                پس از بررسی و انتشار توسط ادمین، در صفحه ویدیوها نمایش داده می‌شود.
              </p>
              <Button
                className="mt-4 w-full"
                variant="outline"
                onClick={() => router.push("/videos")}
              >
                بازگشت به ویدیوها
              </Button>
            </div>
          ) : null}
        </div>
      )}

      <BottomNavigationPlus type="video" dark videoIcon />
    </div>
  );
};
