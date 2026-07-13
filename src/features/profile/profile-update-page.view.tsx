"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Area } from "react-easy-crop";
import {
  Bell,
  BellOff,
  Camera,
  ChevronRight,
  Loader2,
  Trash2,
  UserRound,
} from "lucide-react";

import { AvatarCropModal } from "@/components/avatar-crop-modal";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useUpdateProfile } from "@/features/profile/api/use-update-profile.api";
import type {
  UpdateProfilePayload,
  UserResponseStatus,
} from "@/features/profile/api/use-update-profile.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { getCroppedFile } from "@/lib/crop-image.utils";
import { cn } from "@/lib/utils";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const ToggleSwitch = ({
  enabled,
  disabled,
  onToggle,
  ariaLabel,
}: {
  enabled: boolean;
  disabled?: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onToggle}
    aria-label={ariaLabel}
    aria-pressed={enabled}
    className={cn(
      "relative h-7 w-12 rounded-full transition-colors disabled:opacity-60",
      enabled ? "bg-primary" : "bg-muted-foreground/30",
    )}
  >
    <span
      className={cn(
        "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
        enabled ? "right-0.5" : "right-[22px]",
      )}
    />
  </button>
);

export const ProfileUpdatePageView = () => {
  const router = useRouter();
  const { data: profile, isLoading } = useProfile();
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [responseStatus, setResponseStatus] = useState<UserResponseStatus>("AVAILABLE");
  const [smsEnabled, setSmsEnabled] = useState(true);

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [cropImageName, setCropImageName] = useState("avatar.jpg");
  const [isCropping, setIsCropping] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setFirstName(profile.firstName ?? "");
    setLastName(profile.lastName ?? "");
    setEmail(profile.email ?? "");
    setResponseStatus(profile.responseStatus ?? "AVAILABLE");
    setSmsEnabled(profile.smsNotificationsEnabled ?? true);
  }, [profile]);

  useEffect(() => {
    if (!avatarFile) return;
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  useEffect(() => {
    if (!cropImageSrc) return;
    return () => URL.revokeObjectURL(cropImageSrc);
  }, [cropImageSrc]);

  const handleAvatarPick = (file: File | null) => {
    setAvatarError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("فقط فایل تصویری مجاز است.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setCropImageName(file.name);
    setCropImageSrc(objectUrl);
    setIsCropping(true);
  };

  const handleCropApply = async (croppedAreaPixels: Area) => {
    if (!cropImageSrc) return;

    try {
      const croppedFile = await getCroppedFile(cropImageSrc, croppedAreaPixels, cropImageName);
      setAvatarFile(croppedFile);
      setAvatarError(null);
      setIsCropping(false);
      setCropImageSrc(null);
    } catch {
      setAvatarError("برش تصویر انجام نشد. لطفاً دوباره تلاش کنید.");
    }
  };

  const handleClearAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
    setAvatarError(null);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  const handleResponseStatusChange = (value: UserResponseStatus) => {
    const previous = responseStatus;
    setResponseStatus(value);
    updateProfile(
      { responseStatus: value },
      {
        onSuccess: (data) => {
          if (data.status !== "success") {
            setResponseStatus(previous);
          }
        },
        onError: () => setResponseStatus(previous),
      },
    );
  };

  const handleSmsToggle = () => {
    const next = !smsEnabled;
    const previous = smsEnabled;
    setSmsEnabled(next);
    updateProfile(
      { smsNotificationsEnabled: next },
      {
        onSuccess: (data) => {
          if (data.status !== "success") {
            setSmsEnabled(previous);
          }
        },
        onError: () => setSmsEnabled(previous),
      },
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const payload: UpdateProfilePayload = {
      responseStatus,
      smsNotificationsEnabled: smsEnabled,
    };

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim();

    if (trimmedFirst) payload.firstName = trimmedFirst;
    if (trimmedLast) payload.lastName = trimmedLast;
    if (trimmedEmail) payload.email = trimmedEmail;
    else if (profile?.email) payload.email = "";

    if (avatarFile) payload.avatar = avatarFile;

    updateProfile(payload, {
      onSuccess: (data) => {
        if (data.status === "success") {
          router.push("/profile");
        }
      },
    });
  };

  const avatarUrl = avatarPreview ?? resolveStorageUrl(profile?.avatar);

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
        <Button type="button" variant="ghost" size="icon" className="shrink-0" asChild>
          <Link href="/profile" aria-label="بازگشت">
            <ChevronRight className="size-5" />
          </Link>
        </Button>
        <div className="min-w-0">
          <h1 className="text-base font-bold">ویرایش پروفایل</h1>
          <p className="text-xs text-muted-foreground">اطلاعات شخصی، وضعیت و اعلان‌ها</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5 px-4 py-5">
        <section className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-5">
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              if (avatarFile) {
                handleClearAvatar();
                return;
              }
              avatarInputRef.current?.click();
            }}
            className="group relative rounded-full transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            <Avatar className="size-24 ring-2 ring-primary/20 ring-offset-2 ring-offset-card">
              {avatarUrl ? <AvatarImage src={avatarUrl} alt="" className="object-cover" /> : null}
              <AvatarFallback className="bg-primary/10 text-xl font-bold text-primary">
                {profileInitials(profile)}
              </AvatarFallback>
            </Avatar>
            <span
              className={cn(
                "absolute -bottom-1 -right-1 inline-flex size-8 items-center justify-center rounded-full border border-border bg-background shadow-sm",
                avatarFile
                  ? "text-destructive group-hover:bg-destructive/10"
                  : "text-muted-foreground group-hover:text-primary",
              )}
            >
              {avatarFile ? <Trash2 className="size-4" /> : <Camera className="size-4" />}
            </span>
          </button>

          <div className="text-center">
            <p className="font-semibold text-foreground">{profileDisplayName(profile)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{profile?.phone}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              فرمت JPG، PNG یا WebP — حداکثر ۵ مگابایت
            </p>
          </div>

          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => handleAvatarPick(event.target.files?.[0] ?? null)}
          />

          {avatarError ? <p className="text-xs font-medium text-destructive">{avatarError}</p> : null}
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <h2 className="text-sm font-bold text-foreground">اطلاعات شخصی</h2>
          <div className="space-y-2">
            <Label htmlFor="firstName">
              نام <span className="font-normal text-muted-foreground">(اختیاری)</span>
            </Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              disabled={isLoading || isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">
              نام خانوادگی <span className="font-normal text-muted-foreground">(اختیاری)</span>
            </Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              disabled={isLoading || isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">ایمیل</Label>
            <Input
              id="email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isLoading || isPending}
            />
          </div>
        </section>

        <section
          id="status"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        >
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-bold text-foreground">وضعیت پاسخگویی</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">نمایش شماره تماس برای سایر کاربران</p>
          </div>
          <div className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <UserRound className="size-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">وضعیت پاسخگویی</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  در حالت مشغول، شماره شما مخفی می‌ماند
                </p>
              </div>
            </div>
            <select
              value={responseStatus}
              disabled={isLoading || isPending}
              onChange={(event) =>
                handleResponseStatusChange(event.target.value as UserResponseStatus)
              }
              className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-60"
            >
              <option value="AVAILABLE">در دسترس</option>
              <option value="BUSY">مشغول</option>
            </select>
            {responseStatus === "BUSY" ? (
              <p className="text-xs font-semibold leading-relaxed text-destructive">
                در حالت مشغول، شماره تماس شما از دید سایر کاربران مخفی خواهد شد.
              </p>
            ) : null}
          </div>
        </section>

        <section
          id="notifications"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        >
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-bold text-foreground">اعلان‌ها</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">مدیریت پیامک و اعلان‌های داخل برنامه</p>
          </div>
          <div className="flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                {smsEnabled ? (
                  <Bell className="size-5 text-primary" />
                ) : (
                  <BellOff className="size-5 text-muted-foreground" />
                )}
              </div>
              <div>
                <p className="font-medium text-foreground">اعلان پیامکی</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  پیامک برای تایید/رد محصول و آگهی
                </p>
              </div>
            </div>
            <ToggleSwitch
              enabled={smsEnabled}
              disabled={isLoading || isPending}
              onToggle={handleSmsToggle}
              ariaLabel="اعلان پیامکی"
            />
          </div>
        </section>

        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-sm leading-relaxed text-primary">
            اعلان‌های داخل اپلیکیشن همیشه فعال هستند. با این تنظیم می‌توانید پیامک‌های
            اطلاع‌رسانی را خاموش یا روشن کنید.
          </p>
        </div>

        <Link
          href="/notifications"
          className="block rounded-2xl border border-border bg-card p-4 text-center text-sm font-semibold text-primary transition-colors hover:bg-muted/40"
        >
          مشاهده اعلان‌های من
        </Link>

        <Button type="submit" className="w-full rounded-xl py-5" disabled={isPending || isLoading}>
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              در حال ذخیره...
            </>
          ) : (
            "ذخیره تغییرات"
          )}
        </Button>
      </form>

      <AvatarCropModal
        open={isCropping && Boolean(cropImageSrc)}
        imageSrc={cropImageSrc}
        onCancel={() => {
          setIsCropping(false);
          setCropImageSrc(null);
          if (avatarInputRef.current) avatarInputRef.current.value = "";
        }}
        onApply={handleCropApply}
      />

      <MobileTabBarWithSuspense />
    </div>
  );
};
