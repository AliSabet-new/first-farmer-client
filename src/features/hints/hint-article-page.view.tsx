"use client";

import { Link } from "@/components/link";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";
import { InfoSectionCard } from "@/features/info-pages/components/info-section-card.view";
import { InfoStepList } from "@/features/info-pages/components/info-step-list.view";
import type { HintArticle } from "@/features/hints/hints.config";
import { cn } from "@/lib/utils";

type HintArticlePageViewProps = {
  article: HintArticle;
};

export const HintArticlePageView = ({ article }: HintArticlePageViewProps) => {
  return (
    <InfoPageShell
      title={article.pageTitle}
      backHref="/hints"
      showTabBar={false}
      contentClassName="space-y-4"
    >
      <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-base font-bold leading-7 text-foreground">{article.heading}</h2>
        {article.intro ? (
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{article.intro}</p>
        ) : null}
      </section>

      {article.comparisons?.length ? (
        <div className="space-y-3">
          {article.comparisons.map((item) => (
            <div
              key={item.title}
              className={cn(
                "rounded-2xl border p-4 shadow-sm",
                item.tone === "primary"
                  ? "border-primary/20 bg-primary/5"
                  : "border-secondary/25 bg-secondary/5",
              )}
            >
              <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p>
              {item.footer ? (
                <p className="mt-2 text-xs font-medium text-foreground/80">{item.footer}</p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {article.steps?.length ? <InfoStepList steps={article.steps} /> : null}

      {article.features?.length ? (
        <div className="space-y-3">
          {article.features.map((feature) => (
            <InfoSectionCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              tone={feature.tone}
            />
          ))}
        </div>
      ) : null}

      {article.bullets?.length ? (
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <ul className="space-y-2 text-sm leading-7 text-muted-foreground">
            {article.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-2">
                <span className="text-primary">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {article.tags?.length ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="mb-3 text-sm font-bold text-amber-900">وضعیت‌های برداشت</p>
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-medium text-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {article.tip ? (
        <InfoSectionCard
          title={article.tip.title}
          description={article.tip.description}
          tone="warning"
        />
      ) : null}

      {article.linkHref && article.linkLabel ? (
        <Link
          href={article.linkHref}
          className="block rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-center text-sm font-semibold text-primary transition hover:bg-primary/10"
        >
          {article.linkLabel}
        </Link>
      ) : null}
    </InfoPageShell>
  );
};
