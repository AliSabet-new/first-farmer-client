"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { cn } from "@/lib/utils";

type SearchSuggestionItem = {
  id: string;
  term: string;
  sortOrder: number;
  isActive: boolean;
};

type SearchSuggestionsValue = {
  title: string;
  maxDisplay: number;
  trendingDays: number;
  includeTrending: boolean;
  blockedTerms: string[];
  items: SearchSuggestionItem[];
};

type TrendingTerm = {
  term: string;
  searchCount: number;
};

type AdminSearchSuggestionsData = {
  key?: string;
  value: SearchSuggestionsValue;
  trending?: TrendingTerm[];
};

type SettingsDraft = {
  title: string;
  maxDisplay: string;
  trendingDays: string;
  includeTrending: boolean;
};

const QUERY_KEY = ["admin", "platform-settings", "search-suggestions"] as const;

export const AdminSearchSuggestionsPage = () => {
  const queryClient = useQueryClient();
  const [settingsDraft, setSettingsDraft] = useState<SettingsDraft | null>(null);
  const [newTerm, setNewTerm] = useState("");

  const listQuery = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await adminApi.get<AdminSearchSuggestionsData>(
        "platform-settings/search-suggestions",
      );
      return response.data;
    },
  });

  const value = listQuery.data?.value;
  const trending = listQuery.data?.trending ?? [];
  const settingsSourceKey = value
    ? [
        value.title,
        value.maxDisplay,
        value.trendingDays,
        value.includeTrending ? "1" : "0",
      ].join("|")
    : null;
  const [hydratedSettingsKey, setHydratedSettingsKey] = useState<string | null>(
    null,
  );

  // Reset draft when server settings change (avoid syncing via useEffect).
  if (settingsSourceKey && settingsSourceKey !== hydratedSettingsKey) {
    setHydratedSettingsKey(settingsSourceKey);
    setSettingsDraft({
      title: value!.title,
      maxDisplay: String(value!.maxDisplay),
      trendingDays: String(value!.trendingDays),
      includeTrending: value!.includeTrending,
    });
  }

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    await queryClient.invalidateQueries({ queryKey: ["search", "suggestions"] });
  };

  const settingsMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      adminApi.patch("platform-settings/search-suggestions/settings", body),
    onSuccess: async () => {
      toast.success("تنظیمات جستجوهای پرطرفدار ذخیره شد");
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const createMutation = useMutation({
    mutationFn: async (term: string) =>
      adminApi.post("platform-settings/search-suggestions", {
        term,
        sortOrder: value?.items.length ?? 0,
        isActive: true,
      }),
    onSuccess: async () => {
      toast.success("عبارت اضافه شد");
      setNewTerm("");
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      itemId,
      body,
    }: {
      itemId: string;
      body: Partial<Pick<SearchSuggestionItem, "term" | "sortOrder" | "isActive">>;
    }) => adminApi.update("platform-settings/search-suggestions", itemId, body),
    onSuccess: async () => {
      toast.success("عبارت به‌روزرسانی شد");
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const removeMutation = useMutation({
    mutationFn: async (itemId: string) =>
      adminApi.remove("platform-settings/search-suggestions", itemId),
    onSuccess: async () => {
      toast.success("عبارت حذف شد");
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const blockMutation = useMutation({
    mutationFn: async (term: string) =>
      adminApi.post("platform-settings/search-suggestions/block-term", { term }),
    onSuccess: async () => {
      toast.success("عبارت از پیشنهادهای پرطرفدار پنهان شد");
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const purgeMutation = useMutation({
    mutationFn: async (term: string) =>
      adminApi.post<{ deleted: number; term: string }, { term: string }>(
        "platform-settings/search-suggestions/purge-term",
        { term },
      ),
    onSuccess: async (response) => {
      const deleted = response.data?.deleted ?? 0;
      toast.success(
        deleted > 0
          ? `${deleted} جستجوی کاربران حذف شد`
          : "جستجویی برای حذف پیدا نشد",
      );
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const unblockMutation = useMutation({
    mutationFn: async (term: string) => {
      const nextBlocked = (value?.blockedTerms ?? []).filter(
        (blocked) => blocked.trim() !== term.trim(),
      );
      return adminApi.patch("platform-settings/search-suggestions/settings", {
        blockedTerms: nextBlocked,
      });
    },
    onSuccess: async () => {
      toast.success("عبارت از لیست پنهان خارج شد");
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const saveSettings = () => {
    if (!settingsDraft) return;
    settingsMutation.mutate({
      title: settingsDraft.title.trim() || "جستجوهای پرطرفدار",
      maxDisplay: Math.min(20, Math.max(1, Number(settingsDraft.maxDisplay) || 6)),
      trendingDays: Math.min(90, Math.max(1, Number(settingsDraft.trendingDays) || 30)),
      includeTrending: settingsDraft.includeTrending,
    });
  };

  const settingsDirty =
    !!value &&
    !!settingsDraft &&
    (settingsDraft.title !== value.title ||
      Number(settingsDraft.maxDisplay) !== value.maxDisplay ||
      Number(settingsDraft.trendingDays) !== value.trendingDays ||
      settingsDraft.includeTrending !== value.includeTrending);

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="جستجوهای پرطرفدار"
        description="مدیریت پیشنهادهای دستی، پرجستجوهای واقعی کاربران و نمایش در صفحه جستجو — مثل میدان"
        action={
          <Link
            href="/admin/platform-settings"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            بازگشت به تنظیمات
          </Link>
        }
      />

      {listQuery.isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : null}

      {listQuery.error ? (
        <p className="text-sm text-destructive">
          {(listQuery.error as Error).message || "خطا در دریافت تنظیمات"}
        </p>
      ) : null}

      {value && settingsDraft ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="space-y-4 rounded-lg border border-border/60 bg-muted/10 p-4 lg:p-5">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">نحوه نمایش در صفحه جستجو</h3>
              <p className="text-xs text-muted-foreground">
                ترکیب پیشنهادهای دستی ادمین و پرجستجوهای داغ کاربران. عبارت‌های داغ از جستجوهای
                ثبت‌شده در اپ جمع می‌شود.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="search-suggestions-title">عنوان بخش</Label>
              <Input
                id="search-suggestions-title"
                value={settingsDraft.title}
                onChange={(event) =>
                  setSettingsDraft((prev) =>
                    prev ? { ...prev, title: event.target.value } : prev,
                  )
                }
                placeholder="جستجوهای پرطرفدار"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="max-display">حداکثر تعداد نمایش</Label>
                <Input
                  id="max-display"
                  type="number"
                  min={1}
                  max={20}
                  value={settingsDraft.maxDisplay}
                  onChange={(event) =>
                    setSettingsDraft((prev) =>
                      prev ? { ...prev, maxDisplay: event.target.value } : prev,
                    )
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trending-days">بازه پرجستجوها (روز)</Label>
                <Input
                  id="trending-days"
                  type="number"
                  min={1}
                  max={90}
                  disabled={!settingsDraft.includeTrending}
                  value={settingsDraft.trendingDays}
                  onChange={(event) =>
                    setSettingsDraft((prev) =>
                      prev ? { ...prev, trendingDays: event.target.value } : prev,
                    )
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-border/70 bg-background p-4">
              <div className="space-y-1">
                <Label htmlFor="include-trending">فعال‌سازی پرجستجوهای داغ</Label>
                <p className="text-xs text-muted-foreground">
                  بر اساس جستجوهای واقعی کاربران در بازه زمانی مشخص.
                </p>
              </div>
              <Switch
                dir="ltr"
                id="include-trending"
                checked={settingsDraft.includeTrending}
                onCheckedChange={(checked) =>
                  setSettingsDraft((prev) =>
                    prev ? { ...prev, includeTrending: checked } : prev,
                  )
                }
              />
            </div>

            <Button
              type="button"
              onClick={saveSettings}
              disabled={!settingsDirty || settingsMutation.isPending}
            >
              {settingsMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              ذخیره تنظیمات نمایش
            </Button>
          </div>

          <div className="space-y-4 rounded-lg border border-border/60 bg-muted/10 p-4 lg:p-5">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">پرجستجوهای واقعی کاربران</h3>
              <p className="text-xs text-muted-foreground">
                {settingsDraft.includeTrending
                  ? `تا ${settingsDraft.maxDisplay} عبارت در ${settingsDraft.trendingDays} روز گذشته — پنهان کردن فقط از نمایش حذف می‌کند؛ حذف، رکوردهای جستجوی کاربران را پاک می‌کند.`
                  : "برای نمایش پرجستجوهای کاربران، گزینه بالا را فعال کنید."}
              </p>
            </div>

            {!settingsDraft.includeTrending ? null : trending.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                هنوز جستجوی ثبت‌شده‌ای در این بازه نیست.
              </p>
            ) : (
              <ul className="space-y-2">
                {trending.map((item, index) => (
                  <li
                    key={item.term}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-background px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.term}</p>
                      <p className="text-xs text-muted-foreground">
                        رتبه {index + 1} — {item.searchCount} جستجو
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-foreground"
                        disabled={blockMutation.isPending || purgeMutation.isPending}
                        onClick={() => blockMutation.mutate(item.term)}
                        aria-label={`پنهان کردن ${item.term}`}
                        title="پنهان کردن"
                      >
                        <EyeOff className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        disabled={blockMutation.isPending || purgeMutation.isPending}
                        onClick={() => {
                          if (
                            !window.confirm(
                              `همه جستجوهای کاربران برای «${item.term}» حذف شود؟`,
                            )
                          ) {
                            return;
                          }
                          purgeMutation.mutate(item.term);
                        }}
                        aria-label={`حذف جستجوهای ${item.term}`}
                        title="حذف کامل"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {(value.blockedTerms?.length ?? 0) > 0 ? (
              <div className="space-y-2 border-t border-border/60 pt-4">
                <p className="text-xs font-semibold text-muted-foreground">عبارت‌های پنهان‌شده</p>
                <ul className="space-y-2">
                  {value.blockedTerms.map((term) => (
                    <li
                      key={term}
                      className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-border/70 bg-background px-3 py-2"
                    >
                      <span className="truncate text-sm">{term}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={unblockMutation.isPending}
                        onClick={() => unblockMutation.mutate(term)}
                      >
                        نمایش دوباره
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="space-y-4 rounded-lg border border-border/60 bg-muted/10 p-4 lg:p-5 xl:col-span-2">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">پیشنهادهای دستی ادمین</h3>
              <p className="text-xs text-muted-foreground">
                این عبارت‌ها همیشه اول نمایش داده می‌شوند؛ سپس پرجستجوهای داغ جای خالی را پر می‌کنند.
              </p>
            </div>

            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                const term = newTerm.trim();
                if (!term) return;
                createMutation.mutate(term);
              }}
            >
              <Input
                value={newTerm}
                onChange={(event) => setNewTerm(event.target.value)}
                placeholder="عبارت جدید (مثلاً بذر گندم)"
                className="sm:flex-1"
              />
              <Button
                type="submit"
                disabled={!newTerm.trim() || createMutation.isPending}
                className="shrink-0"
              >
                {createMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
                افزودن
              </Button>
            </form>

            {(value.items?.length ?? 0) === 0 ? (
              <p className="text-sm text-muted-foreground">هنوز عبارت دستی ثبت نشده است.</p>
            ) : (
              <ul className="space-y-2">
                {value.items.map((item) => (
                  <ManualSuggestionRow
                    key={`${item.id}:${item.term}:${item.sortOrder}`}
                    item={item}
                    disabled={
                      updateMutation.isPending || removeMutation.isPending
                    }
                    onSave={(body) =>
                      updateMutation.mutate({ itemId: item.id, body })
                    }
                    onRemove={() => removeMutation.mutate(item.id)}
                  />
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
};

type ManualSuggestionRowProps = {
  item: SearchSuggestionItem;
  disabled: boolean;
  onSave: (
    body: Partial<Pick<SearchSuggestionItem, "term" | "sortOrder" | "isActive">>,
  ) => void;
  onRemove: () => void;
};

const ManualSuggestionRow = ({
  item,
  disabled,
  onSave,
  onRemove,
}: ManualSuggestionRowProps) => {
  // Local edit state is reset by remounting when server item fields change (see key).
  const [term, setTerm] = useState(item.term);
  const [sortOrder, setSortOrder] = useState(String(item.sortOrder));

  const dirty =
    term.trim() !== item.term || Number(sortOrder) !== item.sortOrder;

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border/70 bg-background p-3 sm:flex-row sm:items-center",
        !item.isActive && "opacity-70",
      )}
    >
      <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[1fr_7rem]">
        <Input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          disabled={disabled}
        />
        <Input
          type="number"
          min={0}
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value)}
          disabled={disabled}
          aria-label="ترتیب"
          placeholder="ترتیب"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 rounded-md border border-border/70 px-2 py-1.5">
          <span className="text-xs text-muted-foreground">فعال</span>
          <Switch
            dir="ltr"
            checked={item.isActive}
            disabled={disabled}
            onCheckedChange={(checked) => onSave({ isActive: checked })}
          />
        </div>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={disabled || !dirty || !term.trim()}
          onClick={() =>
            onSave({
              term: term.trim(),
              sortOrder: Math.max(0, Number(sortOrder) || 0),
            })
          }
        >
          ذخیره
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="text-muted-foreground hover:text-destructive"
          disabled={disabled}
          onClick={onRemove}
          aria-label={`حذف ${item.term}`}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
};
