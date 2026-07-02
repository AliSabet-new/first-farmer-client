"use client";

import { useState } from "react";

import { getAuthToken } from "@/lib/auth-token";

export const useIsAuthenticated = () => {
  const [isAuthenticated] = useState(() => Boolean(getAuthToken()));

  return isAuthenticated;
};
