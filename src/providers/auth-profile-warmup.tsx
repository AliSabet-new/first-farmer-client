"use client";

import { useAuthStatus } from "@/hooks/use-auth-status";

/** Starts profile validation as soon as the app shell mounts (before tab bar). */
export const AuthProfileWarmup = () => {
  useAuthStatus();
  return null;
};
