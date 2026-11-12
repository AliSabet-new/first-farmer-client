"use client";

import { useEffect, useRef, useState } from "react";
import { Ban, Camera, Loader2, Trash2 } from "lucide-react";
import type { Area } from "react-easy-crop";

import { AvatarCropModal } from "@/components/avatar-crop-modal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminSelectField,
  ENTITY_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import type { AdminUserMutationInput, AdminUserRecord } from "@/features/admin/user/api/use-admin-users.api";
import { ADMIN_PANEL_ROLES } from "@/features/admin/config/admin-permissions";
import { ROLE_LABELS, getPersianStatusLabel } from "@/features/admin/utils/admin-labels.utils";
import { profileDisplayName, profileInitials, resolveStorageUrl } from "@/features/profile/profile.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ProductDatePicker } from "@/features/products/create/components/product-date-picker.view";
import { getCroppedFile } from "@/lib/crop-image.utils";
import { formatJalaliLabel } from "@/lib/persian-date.utils";

const toBanExpiryDate = (value?: string | null) => (value ? value.slice(0, 10) : "");

const PANEL_ROLE_SET = new Set<string>(ADMIN_PANEL_ROLES);
const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

type Props = {
  user: AdminUserRecord | null;
  isPending: boolean;
  submitLabel: string;
  onSave: (body: AdminUserMutationInput & { phone?: string }) => void;
};

export const AdminUserForm = ({ user, isPending, submitLabel, onSave }: Props) => {
  const isCreate = !user;
  const { data: actor } = useProfile();
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [role, setRole] = useState(user?.role ?? "CUSTOMER");
  const [status, setStatus] = useState(user?.status ?? "ACTIVE");
  const [isVerified, setIsVerified] = useState(user?.isVerified ?? false);
  const [isBanned, setIsBanned] = useState(Boolean(user?.isBanned));
  const [banReason, setBanReason] = useState(user?.banReason ?? "");
  const [banExpiry, setBanExpiry] = useState(toBanExpiryDate(user?.banExpiry));
  const [banError, setBanError] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [cropImageName, setCropImageName] = useState("avatar.jpg");
  const [clearAvatar, setClearAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFirstName(user?.firstName ?? "");
    setLastName(user?.lastName ?? "");
    setPhone(user?.phone ?? "");
    setEmail(user?.email ?? "");
    setUsername(user?.username ?? "");
    setRole(user?.role ?? "CUSTOMER");
    setStatus(user?.status ?? "ACTIVE");
    setIsVerified(user?.isVerified ?? false);
    setIsBanned(Boolean(user?.isBanned));
    setBanReason(user?.banReason ?? "");
    setBanExpiry(toBanExpiryDate(user?.banExpiry));
    setBanError(null);
    setAvatarFile(null);
    setAvatarPreview(null);
    setCropImageSrc(null);
    setCropImageName("avatar.jpg");
    setClearAvatar(false);
  }, [user]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  useEffect(() => {
    if (!cropImageSrc) return;
    return () => URL.revokeObjectURL(cropImageSrc);
  }, [cropImageSrc]);

  const avatarSrc = avatarPreview ?? (user?.avatar && !clearAvatar ? resolveStorageUrl(user.avatar) : null);

  const handleAvatarPick = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > MAX_AVATAR_BYTES) return;

    const objectUrl = URL.createObjectURL(file);
    setCropImageName(file.name);
    setCropImageSrc(objectUrl);
  };

  const handleCropApply = async (croppedAreaPixels: Area) => {
    if (!cropImageSrc) return;
    try {
      const croppedFile = await getCroppedFile(cropImageSrc, croppedAreaPixels, cropImageName, {
        maxSize: 512,
        quality: 0.9,
      });
      setAvatarFile(croppedFile);
      setClearAvatar(false);
      setCropImageSrc(null);
    } catch {
      // Keep silent here; user can retry image selection.
    }
  };
  const isSuperAdmin = actor?.role === "SUPER_ADMIN";
  const roleOptions = isSuperAdmin
    ? ROLE_OPTIONS
    : ROLE_OPTIONS.filter((option) => !PANEL_ROLE_SET.has(option.value));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setBanError(null);
    // Only SUPER_ADMIN may grant admin-panel roles.
    if (PANEL_ROLE_SET.has(role) && !isSuperAdmin) return;

    if (isBanned && banReason.trim().length < 3) {
      setBanError("برای مسدود کردن کاربر، وارد کردن دلیل (حداقل ۳ کاراکتر) الزامی است.");
      return;
    }

    onSave({
      phone: phone.trim(),
      firstName: firstName.trim() || null,
      lastName: lastName.trim() || null,
      email: email.trim() || null,
      username: username.trim() || null,
      role,
      status,
      isVerified,
      isBanned,
      banReason: isBanned ? banReason.trim() : null,
      banExpiry: isBanned && banExpiry ? banExpiry : null,
      avatarFile,
      clearAvatar,
    });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          className="relative"
          onClick={() => {
            if (avatarSrc) {
              setAvatarFile(null);
              setAvatarPreview(null);
              setClearAvatar(Boolean(user?.avatar));
              return;
            }
            avatarInputRef.current?.click();
          }}
        >
          <Avatar className="size-24 ring-2 ring-primary/20">
            <AvatarFallback>{profileInitials({ firstName, lastName, phone })}</AvatarFallback>
            {avatarSrc ? <AvatarImage src={avatarSrc} alt="" /> : null}
          </Avatar>
          <span className="absolute -bottom-1 -right-1 rounded-full border bg-background p-1.5 shadow-sm">
            {avatarSrc ? <Trash2 className="size-3.5 text-destructive" /> : <Camera className="size-3.5" />}
          </span>
        </button>
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            handleAvatarPick(file ?? null);
            event.currentTarget.value = "";
          }}
        />
      </div>
      <AvatarCropModal
        open={Boolean(cropImageSrc)}
        imageSrc={cropImageSrc}
        onCancel={() => setCropImageSrc(null)}
        onApply={handleCropApply}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>نام</Label>
          <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>نام خانوادگی</Label>
          <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>موبایل</Label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" disabled={!isCreate} />
        </div>
        <div className="space-y-2">
          <Label>ایمیل</Label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
        </div>
        <div className="space-y-2">
          <Label>نام کاربری</Label>
          <Input value={username} onChange={(e) => setUsername(e.target.value)} dir="ltr" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <AdminSelectField
          label="نقش"
          value={role}
          onChange={(v) => setRole(v ?? "CUSTOMER")}
          options={roleOptions}
          disabled={!isSuperAdmin && PANEL_ROLE_SET.has(role)}
        />
        <AdminSelectField
          label="وضعیت حساب"
          value={status}
          onChange={(v) => setStatus(v ?? "ACTIVE")}
          options={[...ENTITY_STATUS_OPTIONS]}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        وضعیت حساب: {getPersianStatusLabel(status)}
        {isBanned ? " · مسدود" : ""}
      </p>

      <div className="flex items-center justify-between rounded-xl border p-4">
        <div>
          <p className="text-sm font-medium">تأیید هویت</p>
          <p className="text-xs text-muted-foreground">کاربر تأییدشده</p>
        </div>
        <Switch dir="ltr" checked={isVerified} onCheckedChange={setIsVerified} />
      </div>

      <div className={`rounded-xl border p-4 ${isBanned ? "border-destructive/30 bg-destructive/5" : ""}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ban className="size-4 text-destructive" />
            <span className="text-sm font-medium">مسدودیت حساب</span>
          </div>
          <Switch
            dir="ltr"
            checked={isBanned}
            onCheckedChange={(checked) => {
              setIsBanned(checked);
              if (!checked) setBanError(null);
            }}
          />
        </div>
        {isBanned ? (
          <div className="mt-4 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="ban-reason">دلیل مسدودی</Label>
              <Textarea
                id="ban-reason"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                rows={3}
                placeholder="مثلا: تخلف در ثبت محتوا"
              />
            </div>
            <ProductDatePicker
              label="پایان مسدودی"
              value={banExpiry}
              onChange={setBanExpiry}
              onClear={() => setBanExpiry("")}
              minYearOffset={0}
              maxYearOffset={5}
            />
            {banError ? <p className="text-xs text-destructive">{banError}</p> : null}
          </div>
        ) : null}
      </div>

      <Button type="submit" className="w-full" disabled={isPending || !phone.trim()}>
        {isPending ? <Loader2 className="size-4 animate-spin" /> : submitLabel}
      </Button>
    </form>
  );
};

export const AdminUserDetailInfo = ({ user }: { user: AdminUserRecord }) => (
  <dl className="grid gap-3 sm:grid-cols-2">
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <dt className="text-xs text-muted-foreground">نام</dt>
      <dd className="mt-1 text-sm font-medium">{profileDisplayName(user)}</dd>
    </div>
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <dt className="text-xs text-muted-foreground">موبایل</dt>
      <dd className="mt-1 text-sm font-medium" dir="ltr">
        {user.phone}
      </dd>
    </div>
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <dt className="text-xs text-muted-foreground">نقش</dt>
      <dd className="mt-1 text-sm font-medium">{ROLE_LABELS[user.role] ?? user.role}</dd>
    </div>
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <dt className="text-xs text-muted-foreground">وضعیت</dt>
      <dd className="mt-1 text-sm font-medium">{getPersianStatusLabel(user.status)}</dd>
    </div>
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <dt className="text-xs text-muted-foreground">مسدودی</dt>
      <dd className="mt-1 text-sm font-medium">{user.isBanned ? "مسدود" : "فعال"}</dd>
    </div>
    {user.isBanned ? (
      <>
        <div className="rounded-lg border bg-muted/20 px-3 py-2 sm:col-span-2">
          <dt className="text-xs text-muted-foreground">دلیل مسدودی</dt>
          <dd className="mt-1 text-sm font-medium">{user.banReason || "—"}</dd>
        </div>
        <div className="rounded-lg border bg-muted/20 px-3 py-2">
          <dt className="text-xs text-muted-foreground">پایان مسدودی</dt>
          <dd className="mt-1 text-sm font-medium">
            {user.banExpiry ? formatJalaliLabel(user.banExpiry.slice(0, 10)) ?? "—" : "نامحدود"}
          </dd>
        </div>
      </>
    ) : null}
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <dt className="text-xs text-muted-foreground">موجودی کیف پول</dt>
      <dd className="mt-1 text-sm font-medium">
        {(user.wallet?.balance ?? 0).toLocaleString("fa-IR")} تومان
      </dd>
    </div>
  </dl>
);
