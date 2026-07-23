import { Image } from "@/components/app-image";
import { cn } from "@/lib/utils";

export const COMBINE_ICON_SRC = "/icons/combine.webp";

type CombineIconProps = {
  className?: string;
  /** Fixed pixel size — omit to size via `className` (e.g. size-8). */
  size?: number;
  alt?: string;
};

/** Project-wide combine icon — always `/icons/combine.webp`. */
export const CombineIcon = ({ className, size, alt = "" }: CombineIconProps) => {
  if (size != null) {
    return (
      <Image
        src={COMBINE_ICON_SRC}
        alt={alt}
        width={size}
        height={size}
        className={cn("object-contain", className)}
      />
    );
  }

  return (
    <span className={cn("relative inline-block shrink-0", className)} aria-hidden={!alt}>
      <Image src={COMBINE_ICON_SRC} alt={alt} fill className="object-contain" sizes="48px" />
    </span>
  );
};
