"use client";

import { useCallback, useState } from "react";
import { ChevronRight } from "lucide-react";

import { BottomActionSheet } from "@/components/bottom-action-sheet";
import { HubActionTile } from "@/components/bottom-action-sheet/hub-action-tile.view";
import {
  HUB_KIND_OPTIONS,
  HUB_KIND_STEP_META,
} from "@/components/mobile-tab-bar/hub-kind-options.config";
import { isComingSoonService } from "@/features/services/services.config";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { useApplyDrawerQuery } from "@/features/businesses/hooks/use-apply-drawer-query";
import { useAuthStatus } from "@/hooks/use-auth-status";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { withReturnQuery } from "@/lib/auth-intent.utils";

import type {
  CreateHubSheetProps,
  HubAction,
  HubActionStep,
} from "@/components/mobile-tab-bar/types";

const isComingSoonHref = (href?: string) => Boolean(href && isComingSoonService(href));

const isActionDisabled = (
  action: HubAction,
  resolveDisabled: (disabled?: boolean) => boolean,
) => {
  if (action.disable) return true;
  return resolveDisabled(isComingSoonHref(action.href));
};

type HubStep = "grid" | HubActionStep;

export const CreateHubSheet = ({
  open,
  onOpenChange,
  actions,
  title,
  description,
}: CreateHubSheetProps) => {
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const authStatus = useAuthStatus();
  const { openSupplier, openService } = useApplyDrawerQuery();
  const [step, setStep] = useState<HubStep>("grid");

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) setStep("grid");
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  const closeAndGo = (href: string, requiresAuth?: boolean) => {
    handleOpenChange(false);
    if (requiresAuth && authStatus === "unauthenticated") {
      window.location.assign(withReturnQuery("/auth/signin", href));
      return;
    }
    navigateToProtectedRoute(href);
  };

  const onAction = (action: HubAction) => {
    if (isActionDisabled(action, resolveDisabled)) return;
    // Register drawers are URL-tracked (`?apply=`) via ApplyDrawerHost.
    if (action.step === "apply-kind") {
      handleOpenChange(false);
      openSupplier();
      return;
    }
    if (action.step === "apply-service-category") {
      handleOpenChange(false);
      openService();
      return;
    }
    if (action.step) {
      setStep(action.step);
      return;
    }
    if (!action.href) return;
    closeAndGo(action.href, action.requiresAuth);
  };

  const stepMeta = step !== "grid" ? HUB_KIND_STEP_META[step] : null;
  const sheetTitle = step === "grid" ? title : stepMeta!.title;
  const sheetDescription =
    step === "grid" ? description : stepMeta!.description;
  const kindOptions = step !== "grid" ? HUB_KIND_OPTIONS[step] : [];
  const horizontalCompact =
    step === "apply-service-category" || step === "apply-kind";

  return (
    <BottomActionSheet
      open={open}
      onOpenChange={handleOpenChange}
      title={sheetTitle}
      description={sheetDescription}
    >
      {step !== "grid" ? (
        <button
          type="button"
          onClick={() => setStep("grid")}
          className="-mt-1 mb-1 flex items-center gap-1 self-start text-[12px] font-medium text-muted-foreground transition hover:text-primary"
        >
          <ChevronRight className="size-4" aria-hidden />
          بازگشت
        </button>
      ) : null}

      <div
        className={
          horizontalCompact ? "flex flex-row gap-2" : "grid grid-cols-2 gap-3"
        }
      >
        {step === "grid"
          ? actions.map((action) => (
              <HubActionTile
                key={action.id}
                title={action.title}
                description={action.description}
                iconSrc={action.iconSrc ?? "/icons/products.webp"}
                disabled={isActionDisabled(action, resolveDisabled)}
                onClick={() => onAction(action)}
              />
            ))
          : kindOptions.map((option) => (
              <HubActionTile
                key={option.id}
                title={option.title}
                description={option.description}
                iconSrc={option.iconSrc}
                variant={horizontalCompact ? "compact" : "default"}
                disabled={resolveDisabled(isComingSoonService(option.href))}
                onClick={() => {
                  if (resolveDisabled(isComingSoonService(option.href))) return;
                  closeAndGo(option.href, option.requiresAuth);
                }}
              />
            ))}
      </div>
    </BottomActionSheet>
  );
};
