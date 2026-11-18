import type { ReactNode } from "react";

export const highlightQuery = (text: string, query: string): ReactNode => {
  const needle = query.trim();
  if (!needle) return text;
  const lower = text.toLowerCase();
  const index = lower.indexOf(needle.toLowerCase());
  if (index < 0) return text;
  const before = text.slice(0, index);
  const match = text.slice(index, index + needle.length);
  const after = text.slice(index + needle.length);
  return (
    <>
      {before}
      <mark className="bg-transparent font-extrabold text-primary">{match}</mark>
      {after}
    </>
  );
};
