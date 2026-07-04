import { Camera } from "lucide-react";

type ListingImageCountBadgeProps = {
  count: number;
};

export const ListingImageCountBadge = ({ count }: ListingImageCountBadgeProps) => {
  if (count <= 0) return null;

  return (
    <div className="absolute bottom-1.5 left-1.5 z-10 flex items-center gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-[1px]">
      <Camera size={11} className="text-emerald-400" />
      {count.toLocaleString("fa-IR")}
    </div>
  );
};
