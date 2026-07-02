"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, Plus } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getAuthToken } from "@/lib/auth-token";
import { cn } from "@/lib/utils";

import type { CreateHubSheetProps } from "@/components/common/mobile-tab-bar/types";

export const CreateHubSheet = ({
  open,
  onOpenChange,
  actions,
  title,
  description,
}: CreateHubSheetProps) => {
  const router = useRouter();

  const handleActionClick = (action: CreateHubSheetProps["actions"][number]) => {
    if (action.requiresAuth && !getAuthToken()) {
      router.push(action.authRedirectHref ?? "/auth/signout");
      return;
    }

    router.push(action.href);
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

        <div className="flex flex-col gap-4 overflow-y-auto px-6 pt-4" dir="rtl">
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => handleActionClick(action)}
              className={cn(
                "group flex items-center gap-4 rounded-2xl border bg-card p-4 text-right shadow-sm",
                "transition-all hover:border-primary/30 hover:bg-primary/5 hover:shadow-md active:scale-[0.99]",
              )}
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary">
                <Plus className="size-7 text-primary-foreground" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="block font-semibold text-foreground">
                  {action.title}
                </span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {action.description}
                </span>
              </div>

              <ChevronLeft className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" />
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
};
