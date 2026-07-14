"use client";

import { Drawer } from "vaul";
import { Loader2, Send, ShieldAlert } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  body: string;
  onBodyChange: (value: string) => void;
  error?: string;
  isPending?: boolean;
  onSubmit: () => void;
};

export const ListingReportDrawer = ({
  open,
  onOpenChange,
  body,
  onBodyChange,
  error,
  isPending = false,
  onSubmit,
}: Props) => (
  <Drawer.Root open={open} onOpenChange={onOpenChange}>
    <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 z-[350] bg-black/50 backdrop-blur-[2px]" />
      <Drawer.Content
        className="fixed inset-x-0 bottom-0 z-[360] mx-auto flex max-h-[85vh] max-w-md flex-col rounded-t-3xl border-t border-border bg-background outline-none scrollbar-none"
        style={{ boxShadow: "0 -12px 40px rgba(0,0,0,0.18)" }}
      >
        <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />

        <div className="p-5 pb-8">
          <div className="flex flex-col items-center text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600">
              <ShieldAlert className="size-6" />
            </span>
            <Drawer.Title className="text-base font-bold text-foreground">گزارش تخلف</Drawer.Title>
            <Drawer.Description className="mt-1 text-sm text-muted-foreground">
              در صورت مشاهده محتوای نامناسب، کلاهبرداری یا اطلاعات نادرست، گزارش خود را ثبت کنید.
            </Drawer.Description>
          </div>

          <label className="mt-6 block text-sm font-medium text-foreground" htmlFor="report-description">
            شرح مشکل
          </label>
          <textarea
            id="report-description"
            value={body}
            onChange={(event) => onBodyChange(event.target.value)}
            rows={5}
            maxLength={2000}
            className="mt-2 w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="حداقل ۱۰ کاراکتر — مثلاً قیمت گمراه‌کننده، تصویر نامرتبط، ..."
          />
          {error ? <p className="mt-1.5 text-sm text-red-600">{error}</p> : null}

          <button
            type="button"
            onClick={onSubmit}
            disabled={isPending || body.trim().length < 10}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition disabled:opacity-60"
          >
            {isPending ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                <Send className="size-4 -scale-x-100" />
                ارسال گزارش
              </>
            )}
          </button>
        </div>
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer.Root>
);
