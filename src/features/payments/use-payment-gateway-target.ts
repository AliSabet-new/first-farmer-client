"use client";

import { useEffect, useState } from "react";

import { readTargetQueryParam } from "@/lib/target-query-param";

const getUnavailableLabel = (target: string | null) => {
  const normalized = target?.trim().toLowerCase();
  if (
    normalized === "bazaar" ||
    normalized === "bazar" ||
    normalized === "بازار"
  ) {
    return "درگاه بازار (به زودی !)";
  }
  if (normalized === "myket" || normalized === "مایکت") {
    return "درگاه مایکت (به زودی !)";
  }
  return null;
};

export const usePaymentGatewayTarget = () => {
  const [gatewayState, setGatewayState] = useState<{
    ready: boolean;
    unavailableLabel: string | null;
  }>({ ready: false, unavailableLabel: null });

  useEffect(() => {
    const updateTarget = () => {
      setGatewayState({
        ready: true,
        unavailableLabel: getUnavailableLabel(readTargetQueryParam()),
      });
    };

    updateTarget();
    window.addEventListener("popstate", updateTarget);
    window.addEventListener("pageshow", updateTarget);
    return () => {
      window.removeEventListener("popstate", updateTarget);
      window.removeEventListener("pageshow", updateTarget);
    };
  }, []);

  return gatewayState;
};
