import { SidebarMenu } from "@/components/sidebar-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { SidebarDrawerProps } from "@/components/app-header/components/sidebar-drawer/types";

export const SidebarDrawer = ({ open, onOpenChange }: SidebarDrawerProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        overlayClassName="z-[300]"
        className={cn(
          "z-[310] w-full max-w-full border-0 p-0 sm:max-w-[350px] [&>button]:hidden",
        )}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>منوی کناری</SheetTitle>
        </SheetHeader>
        <SidebarMenu onClose={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
};
