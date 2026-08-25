"use client";

import { ChevronLeft, Plus } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { shortcutDisabledClasses } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { isComingSoonService } from "@/features/services/services.config";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { useAuthStatus } from "@/hooks/use-auth-status";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

import type { CreateHubSheetProps, HubAction } from "@/components/mobile-tab-bar/types";

const isHubActionDisabled = (action: HubAction) =>
  Boolean(action.disable || isComingSoonService(action.href));

type HubActionRowProps = {
  action: HubAction;
  onAction: (action: HubAction) => void;
  authLoading?: boolean;
};

const HubActionRow = ({ action, onAction, authLoading = false }: HubActionRowProps) => {
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const isDisabled =
    resolveDisabled(isHubActionDisabled(action)) ||
    Boolean(action.requiresAuth && authLoading);
  const badge = action.badgeLabel?.trim();

  const content = (
    <>
      <div
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-full bg-primary",
          isDisabled && "bg-muted",
        )}
      >
        <Plus
          className={cn(
            "size-7 text-primary-foreground",
            isDisabled && "text-muted-foreground",
          )}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-end gap-1.5">
          {badge ? (
            <span className="shrink-0 rounded-[5px] bg-[#ff5722] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
              {badge}
            </span>
          ) : null}
          <span
            className={cn(
              "block font-semibold",
              isDisabled ? "text-muted-foreground" : "text-foreground",
            )}
          >
            {action.title}
          </span>
        </div>
        <span className="mt-0.5 block text-sm text-muted-foreground">{action.description}</span>
      </div>

      <ChevronLeft
        className={cn(
          "size-5 shrink-0 text-muted-foreground",
          !isDisabled && "group-hover:text-primary",
        )}
      />
    </>
  );

  const className = cn(
    "group flex items-center gap-4 rounded-2xl border bg-card p-4 text-right shadow-sm transition-all",
    isDisabled
      ? cn(shortcutDisabledClasses, "border-border/70")
      : "hover:border-primary/30 hover:bg-primary/5 hover:shadow-md active:scale-[0.99]",
  );

  if (isDisabled) {
    return (
      <div aria-disabled="true" className={className}>
        {content}
      </div>
    );
  }

  return (
    <button type="button" onClick={() => onAction(action)} className={className}>
      {content}
    </button>
  );
};

export const CreateHubSheet = ({
  open,
  onOpenChange,
  actions,
  title,
  description,
}: CreateHubSheetProps) => {
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const authStatus = useAuthStatus();

  const handleActionClick = (action: HubAction) => {
    if (resolveDisabled(isHubActionDisabled(action))) return;
    if (action.requiresAuth && authStatus === "loading") return;

    onOpenChange(false);

    if (action.requiresAuth && authStatus === "unauthenticated") {
      window.location.assign(withReturnQuery("/auth/signin", action.href));
      return;
    }

    navigateToProtectedRoute(action.href);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        overlayClassName="z-[300]"
        className={cn(
          "z-[310] mx-auto max-h-[85vh] max-w-md rounded-t-[28px] border-0 px-0 pb-8 pt-2",
          "bg-gradient-to-b from-background to-muted/40 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]",
          "[&>button]:hidden",
        )}
      >
        <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />

        <SheetHeader className="px-6 pt-2 text-center">
          <SheetTitle className="text-lg">{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 pt-4 scrollbar-none" dir="rtl">
          {actions.map((action) => (
            <HubActionRow
              key={action.id}
              action={action}
              onAction={handleActionClick}
              authLoading={authStatus === "loading"}
            />
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
};
