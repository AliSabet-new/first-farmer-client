"use client";

import type { LucideIcon } from "lucide-react";
import {
  Eye,
  Headphones,
  LayoutGrid,
  Pencil,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
} from "lucide-react";

import { Link } from "@/components/link";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";
import type { HintArticle, HintFeatureIcon } from "@/features/hints/hints.config";
import { cn } from "@/lib/utils";

const HINT_FEATURE_ICONS: Record<HintFeatureIcon, LucideIcon> = {
  search: Search,
  filters: SlidersHorizontal,
  categories: LayoutGrid,
  star: Star,
  eye: Eye,
  pencil: Pencil,
  headphones: Headphones,
  trash: Trash2,
};

type HintArticlePageViewProps = {
  article: HintArticle;
};

const featureToneStyles = {
  default: {
    card: "border-border/80 bg-background",
    icon: "bg-muted text-muted-foreground",
  },
  primary: {
    card: "border-primary/15 bg-primary/5",
    icon: "bg-primary/10 text-primary",
  },
  secondary: {
    card: "border-secondary/20 bg-secondary/5",
    icon: "bg-secondary/10 text-secondary",
  },
  warning: {
    card: "border-amber-200/80 bg-amber-50/80",
    icon: "bg-amber-100 text-amber-700",
  },
  info: {
    card: "border-sky-200/80 bg-sky-50/80",
    icon: "bg-sky-100 text-sky-700",
  },
} as const;

const HintFeatureRow = ({
  title,
  description,
  icon,
  tone = "default",
}: {
  title: string;
  description: string;
  icon: HintFeatureIcon;
  tone?: keyof typeof featureToneStyles;
}) => {
  const Icon = HINT_FEATURE_ICONS[icon];
  const styles = featureToneStyles[tone];

  return (
    <div className={cn("rounded-xl border p-4", styles.card)}>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg",
            styles.icon,
          )}
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
          <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
};

export const HintArticlePageView = ({ article }: HintArticlePageViewProps) => {
  return (
    <InfoPageShell
      title={article.pageTitle}
      showTabBar={false}
      contentClassName="space-y-6 px-4 py-6"
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold leading-8 text-foreground">{article.heading}</h2>
        {article.intro ? (
          <p className="text-sm leading-7 text-muted-foreground">{article.intro}</p>
        ) : null}
      </section>

      {article.comparisons?.length ? (
        <section className="space-y-3">
          {article.comparisons.map((item) => (
            <div
              key={item.title}
              className={cn(
                "rounded-xl border p-4",
                item.tone === "primary"
                  ? "border-primary/15 bg-primary/5"
                  : "border-secondary/20 bg-secondary/5",
              )}
            >
              <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p>
              {item.footer ? (
                <p className="mt-2 text-xs font-medium text-foreground/80">{item.footer}</p>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}

      {article.steps?.length ? (
        <section className="space-y-3">
          <h3 className="px-1 text-sm font-bold text-foreground">مراحل</h3>
          <ol className="space-y-3">
            {article.steps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <p className="pt-0.5 text-sm leading-7 text-foreground">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {article.features?.length ? (
        <section className="space-y-3">
          <h3 className="px-1 text-sm font-bold text-foreground">امکانات و گزینه‌ها</h3>
          <div className="space-y-2.5">
            {article.features.map((feature) => (
              <HintFeatureRow
                key={feature.title}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                tone={feature.tone}
              />
            ))}
          </div>
        </section>
      ) : null}

      {article.bullets?.length ? (
        <section className="space-y-3">
          <h3 className="px-1 text-sm font-bold text-foreground">موارد قابل ویرایش</h3>
          <ul className="space-y-2 text-sm leading-7 text-muted-foreground">
            {article.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-2">
                <span className="text-primary">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {article.tags?.length ? (
        <section className="space-y-3">
          <h3 className="px-1 text-sm font-bold text-foreground">وضعیت‌های برداشت</h3>
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-amber-200/80 bg-amber-50/80 px-3 py-1 text-[11px] font-medium text-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {article.tip ? (
        <section className="rounded-xl border border-amber-200/80 bg-amber-50/80 p-4">
          <h3 className="text-sm font-bold text-amber-950">{article.tip.title}</h3>
          <p className="mt-2 text-sm leading-7 text-amber-950/85">{article.tip.description}</p>
        </section>
      ) : null}

      {article.linkHref && article.linkLabel ? (
        <Link
          href={article.linkHref}
          className="inline-flex text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {article.linkLabel}
        </Link>
      ) : null}
    </InfoPageShell>
  );
};
