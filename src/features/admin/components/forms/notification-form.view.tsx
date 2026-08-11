"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  AdminSelectField,
  AdminTextareaField,
  AdminTextField,
  NOTIFICATION_TYPE_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { ADMIN_SEARCH_DEBOUNCE_MS } from "@/features/admin/utils/admin-format.utils";
import { useDebounce } from "@/hooks/use-debounce";
import { toLatinDigits } from "@/lib/phone";

type NotificationFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

export const NotificationForm = ({ record, isPending, mode, onSave }: NotificationFormProps) => {
  const [type, setType] = useState(String(record?.type ?? "SYSTEM"));
  const [title, setTitle] = useState(String(record?.title ?? ""));
  const [message, setMessage] = useState(String(record?.message ?? ""));
  const [actionUrl, setActionUrl] = useState(String(record?.actionUrl ?? ""));
  const [userId, setUserId] = useState(String(record?.userId ?? ""));
  const [scope, setScope] = useState<"public" | "private">(record?.userId ? "private" : "public");
  const [userPickerOpen, setUserPickerOpen] = useState(false);
  const [selectedUserLabel, setSelectedUserLabel] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const debouncedUserSearch = useDebounce(userSearch, ADMIN_SEARCH_DEBOUNCE_MS);
  const normalizedUserSearch = useMemo(
    () => toLatinDigits(debouncedUserSearch.trim()),
    [debouncedUserSearch],
  );

  const usersQuery = useQuery({
    queryKey: ["admin", "users", "notification-picker", normalizedUserSearch],
    enabled: mode === "create" && scope === "private" && userPickerOpen,
    queryFn: async () => {
      const response = await adminApi.list<{
        id: number;
        firstName?: string | null;
        lastName?: string | null;
        phone?: string | null;
      }>("users", {
        page: 0,
        limit: normalizedUserSearch ? 50 : 20,
        ...(normalizedUserSearch ? { search: normalizedUserSearch } : {}),
      });
      return response.data.data;
    },
  });

  const userOptions = (usersQuery.data ?? []).map((user) => ({
    value: String(user.id),
    label: `${`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "کاربر"}${user.phone ? ` — ${user.phone}` : ""}`,
  }));

  useEffect(() => {
    setType(String(record?.type ?? "SYSTEM"));
    setTitle(String(record?.title ?? ""));
    setMessage(String(record?.message ?? ""));
    setActionUrl(String(record?.actionUrl ?? ""));
    setUserId(record?.userId != null ? String(record.userId) : "");
    setScope(record?.userId ? "private" : "public");
    setSelectedUserLabel("");
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Record<string, unknown> = {
      type,
      title: title.trim(),
      message: message.trim(),
      actionUrl: actionUrl.trim() || null,
    };
    if (mode === "create") {
      payload.userId = scope === "private" && userId.trim() ? Number(userId) : null;
    }
    onSave(payload);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminSelectField label="نوع اعلان" value={type} onChange={(value) => setType(value ?? "SYSTEM")} options={[...NOTIFICATION_TYPE_OPTIONS]} />
      {mode === "create" ? (
        <>
          <AdminSelectField
            label="مخاطب اعلان"
            value={scope}
            onChange={(value) => {
              const next = (value ?? "public") as "public" | "private";
              setScope(next);
              if (next === "public") {
                setUserId("");
                setSelectedUserLabel("");
              }
            }}
            options={[
              { value: "public", label: "عمومی (پیش‌فرض)" },
              { value: "private", label: "کاربر خاص" },
            ]}
          />
          {scope === "private" ? (
            <AdminSelectField
              label="انتخاب کاربر"
              value={userId || null}
              onChange={(value, option) => {
                setUserId(value ?? "");
                setSelectedUserLabel(option?.label ?? "");
              }}
              options={userOptions}
              displayLabel={selectedUserLabel || null}
              isLoading={usersQuery.isLoading || usersQuery.isFetching}
              onOpenChange={(open) => {
                setUserPickerOpen(open);
                if (!open) setUserSearch("");
              }}
              onSearchChange={setUserSearch}
              filterLocally={false}
              placeholder="شماره موبایل یا نام کاربر را جستجو کنید"
            />
          ) : null}
        </>
      ) : null}
      <AdminTextField label="عنوان" value={title} onChange={setTitle} />
      <AdminTextareaField label="پیام" value={message} onChange={setMessage} rows={5} />
      <AdminTextField label="لینک اقدام (اختیاری)" value={actionUrl} onChange={setActionUrl} dir="ltr" />
      <Button
        type="submit"
        className="w-full"
        disabled={isPending || !title.trim() || !message.trim() || (mode === "create" && scope === "private" && !userId)}
      >
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ارسال اعلان" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
