"use client";

import { useProfile } from "@/features/profile/api/use-profile.api";

/** Starts the shared profile query as soon as the app shell mounts. */
export const AuthProfileWarmup = () => {
  useProfile();
  return null;
};
