"use client";

import { useCallback } from "react";
import { useQueryState, type inferParserType, type ParserBuilder } from "nuqs";

import { urlSheetBooleanParser } from "@/components/url-sheet/url-sheet.params";

type UseUrlSheetOptions = {
  shallow?: boolean;
  clearOnDefault?: boolean;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyParserBuilder = ParserBuilder<any>;

export function useUrlSheet<P extends AnyParserBuilder>(
  paramKey: string,
  parser: P,
  options?: UseUrlSheetOptions,
): {
  value: inferParserType<P>;
  isOpen: boolean;
  open: (value: NonNullable<inferParserType<P>>) => void;
  close: () => void;
  onOpenChange: (next: boolean) => void;
};

export function useUrlSheet(paramKey: string, options?: UseUrlSheetOptions): {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  onOpenChange: (next: boolean) => void;
};

export function useUrlSheet<P extends AnyParserBuilder>(
  paramKey: string,
  parserOrOptions?: P | UseUrlSheetOptions,
  maybeOptions?: UseUrlSheetOptions,
) {
  const hasParser =
    parserOrOptions != null &&
    typeof parserOrOptions === "object" &&
    "withOptions" in parserOrOptions;
  const parser = hasParser ? (parserOrOptions as P) : (urlSheetBooleanParser as unknown as P);
  const options = hasParser ? (maybeOptions ?? {}) : ((parserOrOptions as UseUrlSheetOptions | undefined) ?? {});

  const [value, setValue] = useQueryState(
    paramKey,
    parser.withOptions({
      shallow: options.shallow ?? true,
      clearOnDefault: options.clearOnDefault ?? true,
    }),
  );

  const isOpen = typeof value === "boolean" ? value : value != null && value !== "";

  const close = useCallback(() => {
    void setValue(null, { history: "replace" });
  }, [setValue]);

  const onOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        close();
      }
    },
    [close],
  );

  if (hasParser) {
    return {
      value: value as inferParserType<P>,
      isOpen,
      open: (nextValue: NonNullable<inferParserType<P>>) => {
        void setValue(nextValue, { history: "push" });
      },
      close,
      onOpenChange,
    };
  }

  return {
    isOpen,
    open: () => {
      void setValue(true, { history: "push" });
    },
    close,
    onOpenChange,
  };
}
