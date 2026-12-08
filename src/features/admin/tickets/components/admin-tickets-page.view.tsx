"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Headphones, Ticket } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useDebounce } from "@/hooks/use-debounce";
import { dayKey, formatDaySeparator } from "@/features/chat/api/chat.utils";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminDetailInfo } from "@/features/admin/components/admin-detail-info.view";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import {
  AdminSelectField,
  TICKET_PRIORITY_OPTIONS,
  TICKET_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import { AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
} from "@/features/admin/utils/admin-labels.utils";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { TicketMessageBubble } from "@/features/tickets/components/ticket-message-bubble.view";
import { TicketComposer } from "@/features/tickets/components/ticket-composer.view";
import { TicketCloseConfirmDialog } from "@/features/tickets/components/ticket-close-confirm-dialog.view";
import { isTicketClosed } from "@/features/tickets/api/ticket.utils";

const TICKET_CATEGORY_OPTIONS = Object.entries(TICKET_CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

const idColumn = (): ColumnDef<Record<string, unknown>> => ({
  accessorKey: "id",
  header: "شناسه",
  cell: ({ row }) => row.original.id ?? "—",
});

const ticketUserName = (row: Record<string, unknown>) =>
  [row.userFirstName, row.userLastName].filter(Boolean).join(" ") || null;

const ticketUserLabel = (row: Record<string, unknown>) => {
  const name = ticketUserName(row);
  const phone = row.userPhone != null ? String(row.userPhone) : null;
  const id = row.userId != null ? String(row.userId) : null;
  return { name, phone, id };
};

const createdAtColumn = (): ColumnDef<Record<string, unknown>> => ({
  accessorKey: "createdAt",
  header: "تاریخ ایجاد",
  cell: ({ row }) => toPersianDate(row.original.createdAt as string),
});

export const AdminTicketsPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useQueryState(
    "status",
    parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  );
  const [categoryFilter, setCategoryFilter] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter, categoryFilter]);

  const listQuery = useQuery({
    queryKey: ["admin", "tickets", pageIndex, debouncedSearch, statusFilter, categoryFilter],
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("tickets", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "tickets", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<Record<string, unknown>>("tickets", recordId!);
      return response.data;
    },
    refetchInterval: mode === "edit" && recordId != null ? 12_000 : false,
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (recordId == null) throw new Error("شناسه تیکت مشخص نیست.");
      return adminApi.update("tickets", recordId, payload);
    },
    onSuccess: async () => {
      toast.success("تیکت به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "tickets"] });
    },
  });

  const addMessageMutation = useMutation({
    mutationFn: async ({ body, isInternal }: { body: string; isInternal: boolean }) => {
      if (recordId == null) throw new Error("شناسه تیکت مشخص نیست.");
      return adminApi.post(`tickets/${recordId}/messages`, {
        body,
        isInternal,
      });
    },
    onSuccess: async (_data, variables) => {
      setIsInternalNote(false);
      toast.success(variables.isInternal ? "یادداشت داخلی ثبت شد." : "پاسخ ارسال شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "tickets"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "tickets", "detail", recordId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (recordId == null) throw new Error("شناسه تیکت مشخص نیست.");
      return adminApi.remove("tickets", recordId);
    },
    onSuccess: async () => {
      setDeleteOpen(false);
      close();
      toast.success("تیکت حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "tickets"] });
    },
  });

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      idColumn(),
      {
        accessorKey: "ticketNumber",
        header: "شماره",
        cell: ({ row }) => (
          <span className="font-mono text-xs" dir="ltr">
            {String(row.original.ticketNumber ?? "—")}
          </span>
        ),
      },
      { accessorKey: "subject", header: "موضوع" },
      {
        id: "user",
        header: "کاربر",
        cell: ({ row }) => {
          const user = ticketUserLabel(row.original);
          return (
            <div className="min-w-0">
              <p className="truncate text-sm">{user.name ?? "—"}</p>
              <p className="font-mono text-xs text-muted-foreground" dir="ltr">
                {user.phone ?? (user.id ? `#${user.id}` : "—")}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "دسته",
        cell: ({ row }) =>
          TICKET_CATEGORY_LABELS[String(row.original.category ?? "")] ??
          String(row.original.category ?? "—"),
      },
      {
        accessorKey: "priority",
        header: "اولویت",
        cell: ({ row }) =>
          TICKET_PRIORITY_LABELS[String(row.original.priority ?? "")] ??
          String(row.original.priority ?? "—"),
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={String(row.original.status ?? "")} />,
      },
      createdAtColumn(),
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const id = typeof row.original.id === "number" ? row.original.id : null;
          return (
            <AdminRowActions
              onEdit={id != null ? () => openEdit(id) : undefined}
              onDelete={
                id != null
                  ? () => {
                      openEdit(id);
                      setDeleteOpen(true);
                    }
                  : undefined
              }
            />
          );
        },
      },
    ],
    [openEdit],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const ticket = detailQuery.data;
  const messages = Array.isArray(ticket?.messages) ? (ticket.messages as Record<string, unknown>[]) : [];
  const ticketUserId = typeof ticket?.userId === "number" ? ticket.userId : null;
  const ticketClosed = isTicketClosed(String(ticket?.status ?? ""));

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="مدیریت تیکت‌ها"
        description="پیگیری درخواست‌های پشتیبانی کاربران و پاسخ‌دهی در قالب گفتگو"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={statusFilter || null}
          onChange={(value) => setStatusFilter(value ?? "")}
          options={[{ value: "", label: "همه" }, ...TICKET_STATUS_OPTIONS]}
        />
        <AdminSelectField
          label="فیلتر دسته"
          value={categoryFilter || null}
          onChange={(value) => setCategoryFilter(value ?? "")}
          options={[{ value: "", label: "همه" }, ...TICKET_CATEGORY_OPTIONS]}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو موضوع، شماره تیکت، نام، موبایل یا شناسه کاربر",
            mode: "server",
            value: search,
            onChange: setSearch,
          },
          pagination: {
            mode: "server",
            pageSize: PAGE_SIZE,
            pageIndex,
            pageCount: pagination?.totalPages ?? 0,
            totalItems: pagination?.total ?? 0,
            hasNextPage: pagination?.hasNextPage ?? false,
            hasPreviousPage: pagination?.hasPreviousPage ?? false,
            onPageChange: setPageIndex,
          },
          onRowClick: (row) => {
            if (typeof row.id === "number") openEdit(row.id);
          },
          emptyState: {
            icon: Ticket,
            title: "تیکتی یافت نشد",
            description: "فیلترها را تغییر دهید یا منتظر ثبت تیکت توسط کاربران بمانید.",
          },
        }}
      />

      <AdminDetailSheet
        title={ticket ? `تیکت ${ticket.ticketNumber ?? ticket.id}` : "جزئیات تیکت"}
        description={ticket ? String(ticket.subject ?? "") : "مشاهده گفتگو و پاسخ‌دهی"}
        isLoading={detailQuery.isLoading}
        className="sm:max-w-3xl"
        footer={
          ticket && !ticketClosed ? (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={isInternalNote} onCheckedChange={setIsInternalNote} />
                یادداشت داخلی (فقط برای تیم پشتیبانی)
              </label>
              <TicketComposer
                onSend={(body) =>
                  addMessageMutation.mutate({ body, isInternal: isInternalNote })
                }
                isPending={addMessageMutation.isPending}
                placeholder={isInternalNote ? "یادداشت داخلی..." : "پاسخ به کاربر..."}
              />
            </div>
          ) : ticketClosed ? (
            <p className="text-center text-sm text-muted-foreground">این تیکت بسته شده است.</p>
          ) : undefined
        }
      >
        {ticket ? (
          <div className="space-y-5">
            <AdminDetailInfo
              items={[
                { label: "موضوع", value: String(ticket.subject ?? "—") },
                {
                  label: "شماره",
                  value: (
                    <span dir="ltr" className="font-mono text-xs">
                      {String(ticket.ticketNumber ?? "—")}
                    </span>
                  ),
                },
                {
                  label: "کاربر",
                  value: (() => {
                    const user = ticketUserLabel(ticket);
                    return (
                      <div className="space-y-1">
                        <p>{user.name ?? "—"}</p>
                        <p className="font-mono text-xs" dir="ltr">
                          {user.phone ?? "—"}
                        </p>
                        {user.id ? (
                          <Link
                            href={`/admin/users?detail=${user.id}`}
                            className="text-xs text-primary"
                          >
                            شناسه {user.id} — مشاهده کاربر
                          </Link>
                        ) : null}
                      </div>
                    );
                  })(),
                },
                {
                  label: "دسته",
                  value:
                    TICKET_CATEGORY_LABELS[String(ticket.category ?? "")] ??
                    String(ticket.category ?? "—"),
                },
                {
                  label: "اولویت",
                  value:
                    TICKET_PRIORITY_LABELS[String(ticket.priority ?? "")] ??
                    String(ticket.priority ?? "—"),
                },
                {
                  label: "وضعیت",
                  value:
                    TICKET_STATUS_LABELS[String(ticket.status ?? "")] ??
                    String(ticket.status ?? "—"),
                },
              ]}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <AdminSelectField
                label="دسته"
                value={String(ticket.category ?? "GENERAL")}
                onChange={(value) => updateMutation.mutate({ category: value })}
                options={[...TICKET_CATEGORY_OPTIONS]}
              />
              <AdminSelectField
                label="اولویت"
                value={String(ticket.priority ?? "MEDIUM")}
                onChange={(value) => updateMutation.mutate({ priority: value })}
                options={[...TICKET_PRIORITY_OPTIONS]}
              />
              <AdminSelectField
                label="وضعیت"
                value={String(ticket.status ?? "OPEN")}
                onChange={(value) => updateMutation.mutate({ status: value })}
                options={[...TICKET_STATUS_OPTIONS]}
              />
            </div>

            {!ticketClosed ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full rounded-xl sm:w-auto"
                onClick={() => setCloseOpen(true)}
              >
                <CheckCircle2 className="size-4" />
                بستن تیکت
              </Button>
            ) : null}

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Headphones className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-medium">گفتگو</h3>
                <Badge variant="secondary" className="text-[10px]">
                  {messages.length.toLocaleString("fa-IR")} پیام
                </Badge>
              </div>

              <div className="max-h-[min(52vh,28rem)] space-y-1.5 overflow-y-auto rounded-xl border bg-muted/20 p-3">
                {messages.length ? (
                  messages.map((message, index) => {
                    const prev = messages[index - 1];
                    const showDay =
                      !prev ||
                      dayKey(prev.createdAt as string) !== dayKey(message.createdAt as string);
                    const isInternal = Boolean(message.isInternal);
                    const senderId = Number(message.senderId ?? 0);
                    const isUserMessage = ticketUserId != null && senderId === ticketUserId;

                    return (
                      <Fragment key={String(message.id ?? index)}>
                        {showDay ? (
                          <div className="flex justify-center py-2">
                            <span className="rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">
                              {formatDaySeparator(message.createdAt as string)}
                            </span>
                          </div>
                        ) : null}
                        <TicketMessageBubble
                          body={String(message.body ?? "")}
                          createdAt={String(message.createdAt ?? "")}
                          isOwn={!isUserMessage && !isInternal}
                          variant={isInternal ? "internal" : "default"}
                          senderLabel={isUserMessage ? "کاربر" : isInternal ? undefined : "پشتیبانی"}
                        />
                      </Fragment>
                    );
                  })
                ) : (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    هنوز پیامی ثبت نشده است.
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </AdminDetailSheet>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />

      <TicketCloseConfirmDialog
        open={closeOpen}
        onOpenChange={setCloseOpen}
        isPending={updateMutation.isPending}
        onConfirm={() => {
          updateMutation.mutate(
            { status: "CLOSED" },
            {
              onSuccess: () => setCloseOpen(false),
            },
          );
        }}
      />
    </section>
  );
};
