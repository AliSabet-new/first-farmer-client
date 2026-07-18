"use client";

import type { ListingAttributeRow } from "@/features/category/category-attribute-fields.utils";

type ListingAttributeSpecsGridProps = {
  title?: string;
  rows: ListingAttributeRow[];
};

export const ListingAttributeSpecsGrid = ({
  title = "مشخصات فنی",
  rows,
}: ListingAttributeSpecsGridProps) => {
  if (rows.length === 0) return null;

  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-gray-100/80 p-3">
      <div className="mb-3 border-b border-gray-200 pb-2">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
        {rows.map((row) => (
          <div key={row.key} className="flex flex-col items-center text-center">
            <span className="mb-1 text-xs text-gray-500">{row.label}</span>
            <span className="text-sm font-semibold text-gray-900">
              {row.value}
              {row.unit ? ` ${row.unit}` : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
