import { create } from "zustand";

import type { FloatNavState } from "@/store/use-float-nav/types";

export const useFloatNav = create<FloatNavState>((set) => ({
  isVisible: true,
  setIsVisible: (isVisible) => set({ isVisible }),
}));
