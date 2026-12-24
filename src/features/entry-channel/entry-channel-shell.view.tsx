"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ANDROID_APK_URL, DOWNLOAD_APP_META } from "@/features/download/download.config";
import { api } from "@/lib/api-client";
import {
  captureEntryChannel,
  dismissInstallPopup,
  isInstallPopupDismissed,
  shouldHideInstallPopup,
  type EntryChannel,
} from "@/lib/entry-channel";
import { useSession } from "@/providers/session-provider/use-session";

const reportEntry = async (channel: EntryChannel, path: string) => {
  try {
    await api.post("/analytics/entry", { body: { channel, path } });
  } catch {
    /* tracking must not block the page */
  }
};

export const EntryChannelShell = () => {
  const pathname = usePathname();
  const { hasSession } = useSession();
  const [channel, setChannel] = useState<EntryChannel | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const nextChannel = captureEntryChannel(pathname);
    setChannel(nextChannel);
    void reportEntry(nextChannel, pathname || "/");
  }, [pathname, hasSession]);

  useEffect(() => {
    if (!channel) return;
    if (channel !== "web") {
      setOpen(false);
      return;
    }
    if (shouldHideInstallPopup(pathname) || isInstallPopupDismissed()) {
      setOpen(false);
      return;
    }
    setOpen(true);
  }, [channel, pathname]);

  const closePopup = () => {
    dismissInstallPopup();
    setOpen(false);
  };

  if (channel !== "web") return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closePopup();
      }}
    >
      <DialogContent className="w-[min(92vw,400px)] gap-5 text-center sm:max-w-[400px]">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="text-lg font-black text-[#0a4d26]">
            لطفاً آخرین نسخه اپلیکیشن را نصب کنید
          </DialogTitle>
          <DialogDescription className="sr-only">
            {DOWNLOAD_APP_META.version}
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm font-semibold text-slate-600">{DOWNLOAD_APP_META.version}</p>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button asChild className="h-11 w-full bg-[#008c45] text-white hover:bg-[#076b36]">
            <a href={ANDROID_APK_URL} download rel="noopener noreferrer" onClick={closePopup}>
              نصب آخرین نسخه
            </a>
          </Button>
          <Button type="button" variant="ghost" className="h-10 w-full" onClick={closePopup}>
            بعداً
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
