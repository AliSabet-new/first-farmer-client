import { ChevronRight, Menu, X } from "lucide-react";
import { motion } from "framer-motion";

import { AppLogo } from "@/components/app-logo";
import { Link } from "@/components/link";
import { NotificationBell } from "@/components/notification-bell";
import { Button } from "@/components/ui/button";

import type { HeaderBarProps } from "@/components/app-header/components/header-bar/types";

export const HeaderBar = ({
  showHeader,
  leadingType,
  backHref = "/",
  isAuthenticated,
  isMenuOpen,
  onMenuOpen,
}: HeaderBarProps) => {
  if (!showHeader) {
    return null;
  }

  return (
    <div className="flex items-center justify-between px-3" dir="rtl">
      <div className="shrink-0">
        {leadingType === "logo" ? (
          <AppLogo />
        ) : (
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="size-10 rounded-full"
          >
            <Link href={backHref} backButton aria-label="بازگشت">
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isAuthenticated && <NotificationBell />}
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onMenuOpen}
          className="size-10 shrink-0 rounded-full p-0 [&_svg]:size-5"
          aria-label={isMenuOpen ? "بستن منو" : "منو"}
        >
          <span className="relative block size-5">
            <motion.span
              className="absolute inset-0 flex items-center justify-center"
              animate={isMenuOpen ? { opacity: 0, rotate: 90, scale: 0.7 } : { opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Menu className="size-5" />
            </motion.span>
            <motion.span
              className="absolute inset-0 flex items-center justify-center"
              animate={isMenuOpen ? { opacity: 1, rotate: 0, scale: 1 } : { opacity: 0, rotate: -90, scale: 0.7 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <X className="size-5" />
            </motion.span>
          </span>
        </Button>
      </div>
    </div>
  );
};
