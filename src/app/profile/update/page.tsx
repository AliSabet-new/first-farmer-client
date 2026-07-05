"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useUpdateProfile } from "@/features/profile/api/use-update-profile.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";

const ProfileUpdatePage = () => {
  const router = useRouter();
  const { data: profile, isLoading } = useProfile();
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setFirstName(profile.firstName ?? "");
    setLastName(profile.lastName ?? "");
    setEmail(profile.email ?? "");
  }, [profile]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }

    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    updateProfile(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        avatar: avatarFile ?? undefined,
      },
      {
        onSuccess: (data) => {
          if (data.status === "success") {
            router.push("/profile");
          }
        },
      },
    );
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
        <h1 className="text-base font-bold">ویرایش پروفایل</h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5 px-4 py-5">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-5">
          <Avatar className="size-20 ring-2 ring-primary/20">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt="" className="object-cover" /> : null}
            <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">
              {profileInitials(profile)}
            </AvatarFallback>
          </Avatar>
          <div className="text-center">
            <p className="font-semibold text-foreground">{profileDisplayName(profile)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{profile?.phone}</p>
          </div>
          <Label className="cursor-pointer text-sm font-medium text-primary">
            تغییر تصویر
            <Input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
            />
          </Label>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">نام</Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">نام خانوادگی</Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              disabled={isLoading}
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
              disabled={isLoading}
            />
          </div>
        </div>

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

      <MobileTabBarWithSuspense />
    </div>
  );
};

export default ProfileUpdatePage;
