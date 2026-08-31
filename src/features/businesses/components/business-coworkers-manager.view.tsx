"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, UserRound } from "lucide-react";

import { Image as AppImage } from "@/components/app-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateBusinessCoworker,
  useDeleteBusinessCoworker,
  useMyBusinessCoworkers,
  useUpdateBusinessCoworker,
  type BusinessCoworker,
} from "@/features/businesses/api/use-business-coworkers.api";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { profileInitials, resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

type BusinessCoworkersManagerProps = {
  businessId: number;
  className?: string;
};

type CoworkerFormState = {
  name: string;
  phone: string;
  specialty: string;
  description: string;
  avatar: File | null;
  existingAvatarUrl?: string | null;
};

const emptyForm = (): CoworkerFormState => ({
  name: "",
  phone: "",
  specialty: "",
  description: "",
  avatar: null,
});

export const BusinessCoworkersManager = ({
  businessId,
  className,
}: BusinessCoworkersManagerProps) => {
  const { data: coworkers = [], isLoading } = useMyBusinessCoworkers(businessId);
  const { mutate: createCoworker, isPending: creating } = useCreateBusinessCoworker(businessId);
  const { mutate: updateCoworker, isPending: updating } = useUpdateBusinessCoworker(businessId);
  const { mutate: deleteCoworker, isPending: deleting } = useDeleteBusinessCoworker(businessId);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<BusinessCoworker | null>(null);
  const [form, setForm] = useState<CoworkerFormState>(emptyForm);

  const isPending = creating || updating || deleting;

  useEffect(() => {
    if (!sheetOpen) return;
    if (editing) {
      setForm({
        name: editing.name,
        phone: editing.phone ?? "",
        specialty: editing.specialty ?? "",
        description: editing.description ?? "",
        avatar: null,
        existingAvatarUrl: editing.avatarUrl ?? editing.avatarPath,
      });
      return;
    }
    setForm(emptyForm());
  }, [sheetOpen, editing]);

  const openCreate = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const openEdit = (coworker: BusinessCoworker) => {
    setEditing(coworker);
    setSheetOpen(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      specialty: form.specialty.trim() || undefined,
      description: form.description.trim() || undefined,
      avatar: form.avatar,
    };

    if (editing) {
      updateCoworker(
        {
          coworkerId: editing.id,
          ...payload,
          clearAvatar: !form.avatar && !form.existingAvatarUrl,
        },
        { onSuccess: () => setSheetOpen(false) },
      );
      return;
    }

    createCoworker(payload, { onSuccess: () => setSheetOpen(false) });
  };

  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-bold">کشاورزان همکار</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            شبکه تأمین‌کنندگان و کشاورزانی که با شما همکاری می‌کنند
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 rounded-xl px-3 text-xs"
          onClick={openCreate}
        >
          <Plus className="size-3.5" />
          افزودن
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : coworkers.length === 0 ? (
        <button
          type="button"
          onClick={openCreate}
          className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-white/70 px-4 py-8 text-center transition hover:border-primary/30 hover:bg-primary/5"
        >
          <UserRound className="size-8 text-muted-foreground/50" />
          <p className="text-[13px] font-medium">هنوز کشاورز همکاری ثبت نشده</p>
          <p className="text-[11px] text-muted-foreground">
            با افزودن همکاران، اعتماد خریداران بیشتر می‌شود
          </p>
        </button>
      ) : (
        <div className="space-y-2">
          {coworkers.map((coworker) => {
            const avatarUrl = resolveStorageUrl(coworker.avatarUrl ?? coworker.avatarPath);
            return (
              <div
                key={coworker.id}
                className="flex items-center gap-3 rounded-2xl bg-white/80 px-3.5 py-3 ring-1 ring-black/[0.04]"
              >
                <button
                  type="button"
                  onClick={() => openEdit(coworker)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-right"
                >
                  <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-emerald-100">
                    {avatarUrl ? (
                      <AppImage src={avatarUrl} alt="" fill unoptimized className="object-cover" />
                    ) : (
                      <div className="flex size-full items-center justify-center text-xs font-bold text-emerald-800">
                        {profileInitials({ firstName: coworker.name })}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold">{coworker.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {[coworker.specialty, coworker.phone].filter(Boolean).join(" · ") || "بدون توضیح"}
                    </p>
                  </div>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 text-destructive hover:text-destructive"
                  disabled={isPending}
                  onClick={() => {
                    if (!window.confirm(`«${coworker.name}» از لیست همکاران حذف شود؟`)) return;
                    deleteCoworker(coworker.id);
                  }}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          hideCloseButton
          overlayClassName="z-[300]"
          className="z-[310] mx-auto max-h-[90dvh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
        >
          <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
          <SheetHeader className="px-5 pb-0 pt-3 text-right">
            <SheetTitle className="text-base">
              {editing ? "ویرایش کشاورز همکار" : "افزودن کشاورز همکار"}
            </SheetTitle>
          </SheetHeader>
          <form
            onSubmit={onSubmit}
            className="scrollbar-none mt-4 max-h-[min(70dvh,32rem)] space-y-4 overflow-y-auto px-5"
            dir="rtl"
          >
            <LogoImagePicker
              value={form.avatar}
              existingUrl={form.existingAvatarUrl}
              onChange={(file) => setForm((prev) => ({ ...prev, avatar: file }))}
              onClearExisting={() =>
                setForm((prev) => ({ ...prev, existingAvatarUrl: null }))
              }
              disabled={isPending}
              label="تصویر پروفایل"
              hint="اختیاری — تصویر کشاورز همکار"
            />
            <div>
              <label className="text-[13px] font-medium">نام *</label>
              <Input
                className="mt-1 rounded-xl"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="نام کشاورز یا همکار"
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">تخصص / محصول</label>
              <Input
                className="mt-1 rounded-xl"
                value={form.specialty}
                onChange={(e) => setForm((prev) => ({ ...prev, specialty: e.target.value }))}
                placeholder="مثلاً گندم، صیفی‌جات"
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">شماره تماس</label>
              <Input
                className="mt-1 rounded-xl"
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="09xxxxxxxxx"
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">توضیحات</label>
              <Textarea
                className="mt-1 rounded-xl"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="سابقه همکاری، ظرفیت تولید و..."
              />
            </div>
            <Button
              type="submit"
              className="w-full rounded-xl"
              disabled={isPending || !form.name.trim()}
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              {editing ? "ذخیره تغییرات" : "افزودن همکار"}
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </section>
  );
};
