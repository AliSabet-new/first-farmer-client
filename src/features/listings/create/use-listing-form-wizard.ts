"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { parseAsStringEnum, useQueryState } from "nuqs";

/**
 * Survives client-side step changes within the same JS session, but resets on full
 * page reload — form field/media state is gone after refresh, so we must not keep
 * a mid-wizard `?step=` URL.
 */
let listingWizardSessionActive = false;

/**
 * Multi-step form navigation via nuqs `?step=` in the URL.
 * - Next uses history.push so the browser back button returns one form step.
 * - Refresh / cold load always returns to the first step (form data is lost).
 */
export function useListingFormWizardStep<TId extends string>(
  steps: readonly { id: TId; label: string }[],
  options?: {
    /** Called when leaving the first step (instead of `router.back()`). */
    onExit?: () => void;
  },
) {
  const router = useRouter();
  const onExit = options?.onExit;
  const stepIds = useMemo(() => steps.map((step) => step.id) as [TId, ...TId[]], [steps]);
  const firstId = steps[0]!.id;

  const stepParser = useMemo(
    () => parseAsStringEnum<TId>(stepIds).withDefault(firstId),
    [firstId, stepIds],
  );

  const [stepId, setStepId] = useQueryState("step", stepParser);
  const stepAdvanceLockRef = useRef(false);
  /** How many in-session forward navigations can be undone with history.back(). */
  const pushDepthRef = useRef(0);
  const prevStepIndexRef = useRef(0);
  const coldStartHandledRef = useRef(false);

  const stepIndex = useMemo(() => {
    const idx = steps.findIndex((step) => step.id === stepId);
    return idx >= 0 ? idx : 0;
  }, [stepId, steps]);

  const currentStep = steps[stepIndex]!;

  useEffect(() => {
    const prev = prevStepIndexRef.current;
    if (stepIndex < prev) {
      pushDepthRef.current = Math.max(0, pushDepthRef.current - (prev - stepIndex));
    }
    prevStepIndexRef.current = stepIndex;
  }, [stepIndex]);

  // Cold load / refresh: form state is empty → always land on the first step.
  useEffect(() => {
    if (coldStartHandledRef.current) return;
    coldStartHandledRef.current = true;

    if (!listingWizardSessionActive && stepId !== firstId) {
      pushDepthRef.current = 0;
      prevStepIndexRef.current = 0;
      void setStepId(firstId, { history: "replace" });
    }
  }, [firstId, setStepId, stepId]);

  const navigateToStep = useCallback(
    (nextIndex: number, mode: "push" | "replace") => {
      const clamped = Math.max(0, Math.min(nextIndex, steps.length - 1));
      const nextId = steps[clamped]!.id;
      if (stepId === nextId) return;

      if (mode === "push") {
        listingWizardSessionActive = true;
        pushDepthRef.current += 1;
        void setStepId(nextId, { history: "push" });
      } else {
        if (clamped > 0) listingWizardSessionActive = true;
        void setStepId(nextId, { history: "replace" });
      }
    },
    [setStepId, stepId, steps],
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
      if (onExit) {
        onExit();
        return;
      }
      router.back();
      return;
    }
    if (pushDepthRef.current > 0) {
      router.back();
      return;
    }
    navigateToStep(stepIndex - 1, "replace");
  }, [navigateToStep, onExit, router, stepIndex]);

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
