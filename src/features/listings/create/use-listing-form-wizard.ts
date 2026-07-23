"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Survives client-side step changes within the same JS session, but resets on full
 * page reload — form field/media state is gone after refresh, so we must not keep
 * a mid-wizard `?step=` URL.
 */
let listingWizardSessionActive = false;

/**
 * Multi-step form navigation via `?step=` in the URL.
 * - Next uses history.push so the browser back button returns one form step.
 * - Refresh / cold load always returns to the first step (form data is lost).
 * - Never call router inside a React setState updater (that triggers Router updates during render).
 */
export function useListingFormWizardStep<TId extends string>(
  steps: readonly { id: TId; label: string }[],
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const stepAdvanceLockRef = useRef(false);
  /** How many in-session forward navigations can be undone with history.back(). */
  const pushDepthRef = useRef(0);
  const prevStepIndexRef = useRef(0);
  const coldStartHandledRef = useRef(false);

  const stepIndex = useMemo(() => {
    const raw = searchParams.get("step");
    const idx = steps.findIndex((step) => step.id === raw);
    return idx >= 0 ? idx : 0;
  }, [searchParams, steps]);

  const currentStep = steps[stepIndex]!;

  // Keep push-depth aligned when the user uses browser back/forward.
  useEffect(() => {
    const prev = prevStepIndexRef.current;
    if (stepIndex < prev) {
      pushDepthRef.current = Math.max(0, pushDepthRef.current - (prev - stepIndex));
    }
    prevStepIndexRef.current = stepIndex;
  }, [stepIndex]);

  const buildStepUrl = useCallback(
    (stepId: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", stepId);
      return `${pathname}?${params.toString()}`;
    },
    [pathname, searchParams],
  );

  // Cold load / refresh: form state is empty → always land on the first step.
  useEffect(() => {
    if (coldStartHandledRef.current) return;
    coldStartHandledRef.current = true;

    const firstId = steps[0]!.id;
    const raw = searchParams.get("step");

    if (!listingWizardSessionActive && raw !== firstId) {
      pushDepthRef.current = 0;
      prevStepIndexRef.current = 0;
      router.replace(buildStepUrl(firstId), { scroll: false });
      return;
    }

    if (raw == null || !steps.some((step) => step.id === raw)) {
      router.replace(buildStepUrl(firstId), { scroll: false });
    }
  }, [buildStepUrl, router, searchParams, steps]);

  const navigateToStep = useCallback(
    (nextIndex: number, mode: "push" | "replace") => {
      const clamped = Math.max(0, Math.min(nextIndex, steps.length - 1));
      const nextId = steps[clamped]!.id;
      if (searchParams.get("step") === nextId) return;

      const url = buildStepUrl(nextId);

      if (mode === "push") {
        listingWizardSessionActive = true;
        pushDepthRef.current += 1;
        router.push(url, { scroll: false });
      } else {
        if (clamped > 0) listingWizardSessionActive = true;
        router.replace(url, { scroll: false });
      }
    },
    [buildStepUrl, router, searchParams, steps],
  );

  const setStepIndex = useCallback(
    (next: number | ((current: number) => number), mode: "push" | "replace" = "push") => {
      const resolved = typeof next === "function" ? next(stepIndex) : next;
      navigateToStep(resolved, mode);
    },
    [navigateToStep, stepIndex],
  );

  const goToPreviousStep = useCallback(() => {
    if (stepIndex <= 0) {
      router.back();
      return;
    }
    // Prefer popping history so browser back stack matches form steps.
    if (pushDepthRef.current > 0) {
      router.back();
      return;
    }
    // Refresh / deep-link mid-wizard: no matching push — just rewrite the step param.
    navigateToStep(stepIndex - 1, "replace");
  }, [navigateToStep, router, stepIndex]);

  const goToNextStep = useCallback(
    async (validate: () => Promise<boolean>) => {
      if (stepAdvanceLockRef.current) return false;
      stepAdvanceLockRef.current = true;
      try {
        const ok = await validate();
        if (!ok) return false;
        navigateToStep(Math.min(stepIndex + 1, steps.length - 1), "push");
        return true;
      } finally {
        window.setTimeout(() => {
          stepAdvanceLockRef.current = false;
        }, 350);
      }
    },
    [navigateToStep, stepIndex, steps.length],
  );

  return {
    stepIndex,
    setStepIndex,
    goToPreviousStep,
    goToNextStep,
    stepAdvanceLockRef,
    currentStep,
    isLastStep: stepIndex >= steps.length - 1,
  };
}
