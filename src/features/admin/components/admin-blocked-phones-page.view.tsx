"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { toPersianDate } from "@/features/admin/utils/admin-format.utils";

type BlockedPhone = {
  id: number;
  phone: string;
  note?: string | null;
  createdAt?: string;
};

export const AdminBlockedPhonesPage = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const list = useQuery({
    queryKey: ["admin", "blocked-phones", search],
    queryFn: async () =>
      (await adminApi.get<BlockedPhone[]>("blocked-phones", { search: search.trim() || undefined })).data ?? [],
  });

  const save = useMutation({
    mutationFn: async () => {
      const body = { phone: phone.trim(), note: note.trim() || null };
      if (editingId) {
        return adminApi.update<BlockedPhone, typeof body>("blocked-phones", editingId, body);
      }
      return adminApi.create<BlockedPhone, typeof body>("blocked-phones", body);
    },
    onSuccess: async (response) => {
      toast.success(response.message || (editingId ? "شماره به‌روز شد." : "شماره ممنوع شد."));
      setPhone("");
      setNote("");
      setEditingId(null);
      await queryClient.invalidateQueries({ queryKey: ["admin", "blocked-phones"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "ذخیره ناموفق بود."),
  });

  const remove = useMutation({
    mutationFn: (id: number) => adminApi.remove<null>("blocked-phones", id),
    onSuccess: async () => {
      toast.success("شماره از فهرست حذف شد.");
      setDeleteId(null);
      if (editingId === deleteId) {
        setEditingId(null);
        setPhone("");
        setNote("");
      }
      await queryClient.invalidateQueries({ queryKey: ["admin", "blocked-phones"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "حذف ناموفق بود."),
  });

  const rows = list.data ?? [];

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="شماره‌های ممنوع"
        description="این شماره‌ها نمی‌توانند وارد برنامه شوند و برایشان آگهی یا محصول ثبت نمی‌شود."
      />

      <form
        className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-[1fr_1.4fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <div className="space-y-1">
          <Label>شماره</Label>
          <Input value={phone} onChange={(event) => setPhone(event.target.value)} dir="ltr" placeholder="09xxxxxxxxx" />
        </div>
        <div className="space-y-1">
          <Label>یادداشت</Label>
          <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder="اختیاری" />
        </div>
        <div className="flex items-end gap-2">
          <Button type="submit" disabled={save.isPending || !phone.trim()}>
            {editingId ? "ذخیره ویرایش" : "افزودن"}
          </Button>
          {editingId ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditingId(null);
                setPhone("");
                setNote("");
              }}
            >
              انصراف
            </Button>
          ) : null}
        </div>
      </form>

      <div className="space-y-3">
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جستجوی شماره یا یادداشت" />
        {list.isLoading ? <p className="text-sm text-muted-foreground">در حال بارگذاری...</p> : null}
        {!list.isLoading && rows.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">شماره ممنوعی نیست.</p>
        ) : (
          <ul className="divide-y rounded-lg border bg-card">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p dir="ltr" className="font-medium">
                    {row.phone}
                  </p>
                  <p className="text-sm text-muted-foreground">{row.note || "بدون یادداشت"}</p>
                  <p className="text-xs text-muted-foreground">{toPersianDate(row.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(row.id);
                      setPhone(row.phone);
                      setNote(row.note ?? "");
                    }}
                  >
                    <Pencil className="size-4" />
                    ویرایش
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setDeleteId(row.id)}>
                    <Trash2 className="size-4" />
                    حذف
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDeleteDialog
        open={deleteId != null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="حذف شماره ممنوع"
        description="این شماره دوباره می‌تواند وارد برنامه شود و آگهی یا محصول ثبت کند."
        isPending={remove.isPending}
        onConfirm={() => {
          if (deleteId != null) remove.mutate(deleteId);
        }}
      />
    </section>
  );
};
