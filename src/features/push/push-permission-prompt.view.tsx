"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, X } from "lucide-react";

import { api } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

const DISMISS_KEY = "ff-push-prompt-dismissed-v2";

type PublicKeyResponse = {
  data?: { publicKey?: string; enabled?: boolean };
};

type PromptSettings = {
  promptEnabled: boolean;
  promptDelaySeconds: number;
  promptTitle: string;
  promptBody: string;
  promptAcceptLabel: string;
  promptDismissLabel: string;
};

const fallbackPrompt: PromptSettings = {
  promptEnabled: true,
  promptDelaySeconds: 2,
  promptTitle: "خبرهای اول‌کشاورز را از دست ندهید",
  promptBody: "پیام‌ها و خبرهای مهم اول‌کشاورز رو از دست نده",
  promptAcceptLabel: "خبرم کن",
  promptDismissLabel: "فعلاً نه",
};

const urlBase64ToUint8Array = (value: string) => {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1) {
    output[index] = raw.charCodeAt(index);
  }
  return output;
};

const saveSubscription = async (registration: ServiceWorkerRegistration) => {
  const keyResponse = await api.get<PublicKeyResponse>(
    "/push/vapid-public-key",
  );
  const publicKey = keyResponse.data?.publicKey;
  if (!keyResponse.data?.enabled || !publicKey) return false;

  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    }));
  const json = subscription.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) return false;

  await api.post("/push/subscriptions", {
    body: {
      endpoint: json.endpoint,
      keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
    },
  });
  return true;
};

export const PushPermissionPrompt = () => {
  const { hasSession } = useSession();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [copy, setCopy] = useState<PromptSettings>(fallbackPrompt);

  useEffect(() => {
    if (!hasSession || typeof window === "undefined") return;
    if (
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      return;
    }
    if (Notification.permission === "denied") return;

    let cancelled = false;
    let timer = 0;

    const prepare = async () => {
      let settings = fallbackPrompt;
      try {
        const response = await api.get<{ data?: { value?: PromptSettings } }>(
          "/platform-settings/web_push_prompt",
        );
        if (response.data?.value)
          settings = { ...fallbackPrompt, ...response.data.value };
      } catch {
        settings = fallbackPrompt;
      }
      if (cancelled) return;
      setCopy(settings);

      if (Notification.permission === "granted") {
        void navigator.serviceWorker.ready
          .then((registration) => saveSubscription(registration))
          .catch(() => undefined);
        return;
      }
      if (!settings.promptEnabled) return;
      if (window.localStorage.getItem(DISMISS_KEY) === "1") return;
      const delay =
        Math.max(0, Number(settings.promptDelaySeconds) || 0) * 1000;
      timer = window.setTimeout(() => {
        if (!cancelled) setOpen(true);
      }, delay);
    };

    void prepare();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hasSession]);

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setOpen(false);
  };

  const enable = async () => {
    setPending(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        dismiss();
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const saved = await saveSubscription(registration);
      if (saved) setOpen(false);
    } catch {
      setOpen(false);
    } finally {
      setPending(false);
    }
  };

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="pointer-events-none fixed inset-x-0 top-0 mx-auto w-full max-w-md px-3 pt-[max(0.75rem,env(safe-area-inset-top))]"
      style={{ zIndex: 2147483000 }}
    >
      <div className="pointer-events-auto overflow-hidden rounded-2xl border border-emerald-800/15 bg-white shadow-[0_18px_40px_-16px_rgba(6,78,59,0.45)]">
        <div className="flex items-start gap-3 bg-gradient-to-l from-emerald-50 to-white px-3.5 pt-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <Bell className="size-5" />
          </span>
          <div className="min-w-0 flex-1 pb-1">
            <p className="text-[14px] font-extrabold leading-6 text-[#123a22]">
              {copy.promptTitle}
            </p>
            <p className="mt-1 text-[12px] leading-6 text-[#4d5c54]">
              {copy.promptBody}
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="flex size-7 shrink-0 items-center justify-center rounded-full text-[#8b968f] hover:bg-white"
            aria-label="بستن"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex gap-2 px-3.5 pt-3 pb-3.5">
          <button
            type="button"
            disabled={pending}
            onClick={() => void enable()}
            className="h-11 flex-1 rounded-xl bg-emerald-600 text-[13px] font-extrabold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {pending ? "در حال روشن کردن..." : copy.promptAcceptLabel}
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="h-11 rounded-xl border border-slate-200 px-3.5 text-[12px] font-bold text-[#5d6c63]"
          >
            {copy.promptDismissLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
