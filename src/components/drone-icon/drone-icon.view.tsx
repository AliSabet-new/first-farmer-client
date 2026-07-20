import { Image } from "@/components/app-image";
import { cn } from "@/lib/utils";

export const DRONE_ICON_SRC = "/icons/dron-icon.webp";

type DroneIconProps = {
  className?: string;
  /** Fixed pixel size — omit to size via `className` (e.g. size-8). */
  size?: number;
  alt?: string;
};

/** Project-wide drone icon — always `/icons/dron-icon.webp`. */
export const DroneIcon = ({ className, size, alt = "" }: DroneIconProps) => {
  if (size != null) {
    return (
      <Image
        src={DRONE_ICON_SRC}
        alt={alt}
        width={size}
        height={size}
        className={cn("object-contain", className)}
      />
    );
  }

  return (
    <span className={cn("relative inline-block shrink-0", className)} aria-hidden={!alt}>
      <Image src={DRONE_ICON_SRC} alt={alt} fill className="object-contain" sizes="48px" />
    </span>
  );
};
