import Image from "next/image";
import { X } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

import type { FloatingSupportButtonProps } from "@/components/common/app-header/components/floating-support-button/types";

export const FloatingSupportButton = ({
  isOpen,
  maxWidth = "max-w-md",
  onOpenWelcome,
}: FloatingSupportButtonProps) => {
  return (
    <div className="pointer-events-none animate-in fade-in slide-in-from-bottom-4 fixed inset-x-0 bottom-20 z-[180] w-full duration-300">
      <div className={cn("mx-auto flex w-full justify-end px-4", maxWidth)} dir="ltr">
        <div className="pointer-events-auto relative flex items-center justify-center">
        {!isOpen && (
          <span className="absolute size-full animate-ping rounded-full border border-primary/40" />
        )}

        <button
          type="button"
          onClick={onOpenWelcome}
          className={cn(
            "relative flex size-14 items-center justify-center overflow-hidden rounded-full",
            "border border-primary/30 bg-primary/80 shadow-lg",
            "transition-all hover:shadow-xl active:scale-95",
          )}
          aria-label={isOpen ? "بستن پشتیبانی" : "پشتیبانی اول کشاورز"}
        >
          <motion.span
            className="absolute inset-0 flex items-center justify-center"
            animate={isOpen ? { opacity: 0, scale: 0.75, rotate: -90 } : { opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Image
              src="/support/support.png"
              alt="پشتیبانی"
              width={32}
              height={32}
              className="size-8"
            />
          </motion.span>
          <motion.span
            className="absolute inset-0 flex items-center justify-center"
            animate={isOpen ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.75, rotate: 90 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <X className="size-6 text-primary-foreground" />
          </motion.span>
        </button>
        </div>
      </div>
    </div>
  );
};
