import { create } from "zustand";

import type { SidebarState } from "@/store/use-sidebar/types";

export const useSidebar = create<SidebarState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}));
