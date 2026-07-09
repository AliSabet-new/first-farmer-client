"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";

import { useCreateTicket } from "@/features/tickets/api/use-ticket-actions.api";
import type { TicketCategory, TicketPriority } from "@/features/tickets/api/ticket.types";
import {
  TICKET_CATEGORY_OPTIONS,
  TICKET_PRIORITY_OPTIONS,
} from "@/features/tickets/api/ticket.utils";

export const TicketCreatePageView = () => {
  const router = useRouter();
  const createTicket = useCreateTicket();

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<TicketCategory>("GENERAL");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [body, setBody] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!subject.trim() || !body.trim()) return;

    const created = await createTicket.mutateAsync({
      subject: subject.trim(),
      category,
      priority,
      body: body.trim(),
    });

    router.replace(`/support/tickets/${created.id}`);
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/30" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push("/support/tickets")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 text-center text-sm font-semibold text-foreground">
            تیکت جدید
          </h1>
          <span className="size-9 shrink-0" />
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-border bg-card p-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ticket-subject">موضوع</Label>
            <input
              id="ticket-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="مثلاً مشکل در ثبت آگهی"
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={255}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <AdminSelectField
              label="دسته‌بندی"
              value={category}
              onChange={(value) => setCategory((value as TicketCategory) ?? "GENERAL")}
              options={[...TICKET_CATEGORY_OPTIONS]}
            />
            <AdminSelectField
              label="اولویت"
              value={priority}
              onChange={(value) => setPriority((value as TicketPriority) ?? "MEDIUM")}
              options={[...TICKET_PRIORITY_OPTIONS]}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ticket-body">شرح مشکل</Label>
            <Textarea
              id="ticket-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={6}
              placeholder="لطفاً مشکل را با جزئیات بنویسید تا سریع‌تر راهنمایی‌تان کنیم."
              className="rounded-xl resize-none"
            />
          </div>
        </section>

        <Button
          type="submit"
          className="w-full rounded-2xl py-6 text-base font-semibold"
          disabled={createTicket.isPending || !subject.trim() || !body.trim()}
        >
          {createTicket.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              در حال ثبت...
            </>
          ) : (
            "ثبت تیکت و شروع گفتگو"
          )}
        </Button>
      </form>
    </div>
  );
};
