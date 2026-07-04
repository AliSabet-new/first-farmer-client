"use client";

import { Drawer } from "vaul";
import { Send } from "lucide-react";

type ProductDetailReportDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportBody: string;
  onReportBodyChange: (value: string) => void;
  reportError: string;
  loading: boolean;
  onSubmit: () => void;
};

export const ProductDetailReportDrawer = ({
  open,
  onOpenChange,
  reportBody,
  onReportBodyChange,
  reportError,
  loading,
  onSubmit,
}: ProductDetailReportDrawerProps) => {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[350] bg-black/50" />
        <Drawer.Content
          className="fixed inset-x-0 bottom-0 z-[360] mx-auto flex max-h-[85vh] max-w-md flex-col rounded-t-2xl bg-white outline-none"
          style={{ boxShadow: "0 -8px 32px rgba(0,0,0,0.2)" }}
        >
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-zinc-300" />
          <div className="p-5 pb-8">
            <Drawer.Title className="text-center text-base font-bold text-gray-900">
              گزارش تخلف
            </Drawer.Title>
            <p className="mt-1 text-center text-sm text-gray-500">دلیل تخلف را ذکر نمایید</p>

            <label className="mt-6 block text-sm font-medium text-gray-800">علت تخلف</label>
            <textarea
              value={reportBody}
              onChange={(e) => onReportBodyChange(e.target.value)}
              rows={5}
              className="mt-2 w-full resize-none rounded-lg border border-emerald-500/50 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="حداقل ۱۰ کاراکتر..."
            />
            {reportError ? <p className="mt-1 text-sm text-red-600">{reportError}</p> : null}

            <button
              type="button"
              onClick={onSubmit}
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-newreezGreen py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  ارسال گزارش
                </>
              )}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
