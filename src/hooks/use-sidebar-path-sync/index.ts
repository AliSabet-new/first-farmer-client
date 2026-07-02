"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { useSidebar } from "@/store/use-sidebar";

export const useSidebarPathSync = () => {
  const pathname = usePathname();
  const close = useSidebar((state) => state.close);

  useEffect(() => {
    close();
  }, [pathname, close]);
};
