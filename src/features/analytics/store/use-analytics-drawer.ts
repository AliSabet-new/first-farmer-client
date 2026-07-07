import { create } from "zustand";

type AnalyticsDrawerState = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

export const useAnalyticsDrawer = create<AnalyticsDrawerState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
