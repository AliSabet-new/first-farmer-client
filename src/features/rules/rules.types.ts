export type RulesContentBlock =
  | { type: "title"; text: string }
  | { type: "subtitle"; text: string }
  | { type: "section-title"; text: string }
  | { type: "paragraph"; text: string };
