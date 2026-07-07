import { ChevronLeft } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

type InfoLinkRowProps = {
  href: string;
  order: number;
  title: string;
  className?: string;
};

export const InfoLinkRow = ({ href, order, title, className }: InfoLinkRowProps) => {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-sm transition hover:border-primary/25 hover:bg-primary/5",
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
        {order}
      </span>
      <span className="min-w-0 flex-1 text-sm font-semibold leading-6 text-foreground">
        {title}
      </span>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
};
