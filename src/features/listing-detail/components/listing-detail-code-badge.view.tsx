"use client";

type ListingDetailCodeBadgeProps = {
  label: string;
  code: number;
};

export const ListingDetailCodeBadge = ({ label, code }: ListingDetailCodeBadgeProps) => {
  return (
    <span className="shrink-0 rounded-md bg-gray-100 px-3 py-2 text-xs font-mono font-semibold text-gray-700">
      {label}: {code.toLocaleString("fa-IR")}
    </span>
  );
};
