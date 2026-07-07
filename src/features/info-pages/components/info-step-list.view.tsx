import { cn } from "@/lib/utils";

type InfoStepListProps = {
  steps: string[];
  className?: string;
};

export const InfoStepList = ({ steps, className }: InfoStepListProps) => {
  return (
    <ol className={cn("space-y-3", className)}>
      {steps.map((step, index) => (
        <li
          key={index}
          className="flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {index + 1}
          </span>
          <p className="text-sm leading-7 text-foreground">{step}</p>
        </li>
      ))}
    </ol>
  );
};
