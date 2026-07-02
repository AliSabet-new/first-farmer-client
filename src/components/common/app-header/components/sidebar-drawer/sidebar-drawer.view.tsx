import { SidebarMenu } from "@/components/common/sidebar-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { SidebarDrawerProps } from "@/components/common/app-header/components/sidebar-drawer/types";

export const SidebarDrawer = ({ open, onOpenChange }: SidebarDrawerProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        overlayClassName="z-[260]"
        className={cn(
          "z-[270] w-full max-w-full border-0 p-0 sm:max-w-[350px] [&>button]:hidden",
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
