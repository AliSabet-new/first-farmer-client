"use client";

import { Award, Rocket, ShieldCheck } from "lucide-react";

import { DOWNLOAD_FEATURES } from "@/features/download/download.config";

const FEATURE_ICONS = {
  free: Award,
  fast: Rocket,
  secure: ShieldCheck,
} as const;

export const DownloadFeatureStrip = () => (
  <section className="grid grid-cols-3 gap-3 py-1">
    {DOWNLOAD_FEATURES.map((feature) => {
      const Icon = FEATURE_ICONS[feature.id];

      return (
        <div
          key={feature.id}
          className="flex flex-col items-center gap-1.5 text-center"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="size-4" />
          </span>
          <p className="text-[11px] font-bold text-foreground">{feature.title}</p>
          <p className="text-[10px] leading-4 text-muted-foreground">
            {feature.description}
          </p>
        </div>
      );
    })}
  </section>
);
