import { cn } from "@/lib/utils";

type ServicesSectionHeaderProps = {
  title: string;
  className?: string;
};

export const ServicesSectionHeader = ({ title, className }: ServicesSectionHeaderProps) => (
  <div className={cn("mb-3 flex items-center gap-2", className)}>
    <span aria-hidden className="block h-3.5 w-[3px] rounded-full bg-primary" />
    <h2 className="text-[13px] font-bold text-foreground">{title}</h2>
  </div>
);
