"use client";

import { RulesContent } from "@/features/rules/components/rules-content";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";

export const RulesPageView = () => {
  return (
    <InfoPageShell
      title="قوانین و مقرارات"
      subtitle="شرایط، الزامات و تعهدات استفاده"
      backHref="/"
      showTabBar
    >
      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm select-none sm:p-5">
        <RulesContent />
      </section>
    </InfoPageShell>
  );
};
