import { cn } from "@/lib/utils";

type ShimmerProps = React.ComponentProps<"div"> & {
  rounded?: "sm" | "md" | "lg" | "xl" | "full" | "none";
  delayMs?: number;
};

const roundedMap = {
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
  none: "rounded-none",
} as const;

export const Shimmer = ({
  className,
  rounded = "md",
  delayMs = 0,
  style,
  ...props
}: ShimmerProps) => {
  return (
    <div
      aria-hidden
      className={cn(
        "relative overflow-hidden bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100",
        roundedMap[rounded],
        className,
      )}
      style={style}
      {...props}
    >
      <div
        className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/80 to-transparent"
        style={{ animationDelay: `${delayMs}ms` }}
      />
    </div>
  );
};
