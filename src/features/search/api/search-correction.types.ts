export type SearchCorrectionConfidence =
  | "exact"
  | "high"
  | "medium"
  | "low"
  | "ambiguous";

export type SearchCorrectionMeta = {
  original: string;
  normalized: string;
  corrected?: string;
  applied: boolean;
  confidence: SearchCorrectionConfidence;
  suggestion?: string;
};
