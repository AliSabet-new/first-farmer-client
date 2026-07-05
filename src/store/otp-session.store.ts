import { create } from "zustand";

interface OtpSessionStore {
  otpSession: string;
  phone: string;
  setPhone: (phone: string) => void;
  setOtpSession: (otpSession: string) => void;
  clearAuthSession: () => void;
}

export const useOtpSessionStore = create<OtpSessionStore>((set) => ({
  otpSession: "",
  phone: "",
  setPhone: (phone: string) => set({ phone }),
  setOtpSession: (otpSession: string) => set({ otpSession }),
  clearAuthSession: () => set({ otpSession: "", phone: "" }),
}));
