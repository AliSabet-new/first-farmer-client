import { cn } from "@/lib/utils";

type ServicesSectionHeaderProps = {
  title: string;
  className?: string;
};

export const ServicesSectionHeader = ({ title, className }: ServicesSectionHeaderProps) => (
  <div className={cn("mb-3 flex items-center gap-2", className)}>
    <span aria-hidden className="block h-5 w-1 rounded-full bg-newreezGreen" />
    <h2 className="text-sm font-bold text-foreground">{title}</h2>
  </div>
);
