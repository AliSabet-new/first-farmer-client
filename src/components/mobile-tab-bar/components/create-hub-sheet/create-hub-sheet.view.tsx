"use client";

import {
  BottomActionSheet,
  BottomActionSheetRow,
} from "@/components/bottom-action-sheet";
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

    onOpenChange(false);

    if (action.requiresAuth && authStatus === "unauthenticated") {
      window.location.assign(withReturnQuery("/auth/signin", action.href));
      return;
    }

    navigateToProtectedRoute(action.href);
  };

  return (
    <BottomActionSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
    >
      {actions.map((action) => {
        const isDisabled = resolveDisabled(isHubActionDisabled(action));
        return (
          <div
            key={action.id}
            className={cn(isDisabled && shortcutDisabledClasses)}
          >
            <BottomActionSheetRow
              title={action.title}
              description={action.description}
              icon={action.icon}
              badge={action.badgeLabel}
              disabled={isDisabled}
              onClick={() => handleActionClick(action)}
            />
          </div>
        );
      })}
    </BottomActionSheet>
  );
};
