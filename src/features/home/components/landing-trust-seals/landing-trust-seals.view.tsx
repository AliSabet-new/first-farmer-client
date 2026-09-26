"use client";

import { Image } from "@/components/app-image";
import {
  ECUNION_TRUST_LOGO_SRC,
  ECUNION_VERIFY_URL,
  FARS_IT_SENF_URL,
} from "@/components/app-header/config";
import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { useShowDesktopTrustSeals } from "@/hooks/use-show-desktop-trust-seals";
import { cn } from "@/lib/utils";

const ENAMAD_HTML =
  "<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=625729&Code=Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=625729&Code=Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu' alt='' style='cursor:pointer' code='Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu'></a>";

type SealAction =
  | { kind: "link"; href: string }
  | { kind: "popup"; href: string }
  | { kind: "enamad" };

type SealItem = {
  id: string;
  alt: string;
  src?: string;
  action: SealAction;
};

const SEALS: SealItem[] = [
  {
    id: "enamad",
    alt: "ای‌نماد",
    action: { kind: "enamad" },
  },
  {
    id: "ecunion",
    alt: "نماد اعتماد الکترونیک",
    src: ECUNION_TRUST_LOGO_SRC,
    action: { kind: "popup", href: ECUNION_VERIFY_URL },
  },
  {
    id: "fars-senf",
    alt: "فارس آی‌تی سنف",
    src: "/trust/fars-it-senf.svg",
    action: { kind: "link", href: FARS_IT_SENF_URL },
  },
];

function openTrustPopup(url: string) {
  window.open(
    url,
    "Popup",
    "toolbar=no,location=no,statusbar=no,menubar=no,scrollbars=1,resizable=0,width=300,height=300,top=30",
  );
}

const sealClassName = cn(
  "flex size-[70px] items-center justify-center rounded-2xl bg-gray-50",
  "transition hover:bg-gray-100 hover:opacity-90",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
);

function SealTile({ seal }: { seal: SealItem }) {
  if (seal.action.kind === "enamad") {
    return (
      <div
        className={cn(
          sealClassName,
          "[&_img]:size-[60px] [&_img]:object-contain",
        )}
        dangerouslySetInnerHTML={{ __html: ENAMAD_HTML }}
      />
    );
  }

  const image = (
    <Image
      src={seal.src!}
      alt={seal.alt}
      width={60}
      height={60}
      unoptimized
      className="size-[60px] object-contain"
    />
  );

  if (seal.action.kind === "popup") {
    const href = seal.action.href;
    return (
      <button
        type="button"
        onClick={() => openTrustPopup(href)}
        className={sealClassName}
        aria-label={seal.alt}
      >
        {image}
      </button>
    );
  }

  return (
    <a
      href={seal.action.href}
      target="_blank"
      rel="noopener noreferrer"
      className={sealClassName}
      aria-label={seal.alt}
    >
      {image}
    </a>
  );
}

/** Desktop browser only — same column width / section chrome as other landing blocks. */
export const LandingTrustSeals = () => {
  const show = useShowDesktopTrustSeals();

  if (!show) return null;

  return (
    <section
      aria-label="به ما اعتماد کن"
      className="mx-auto hidden w-full max-w-md py-3 lg:block"
      dir="rtl"
    >
      <LandingSectionHeader title="به ما اعتماد کن" />

      <div className="mt-3 flex items-center justify-center gap-6 px-3">
        {SEALS.map((seal) => (
          <SealTile key={seal.id} seal={seal} />
        ))}
      </div>
    </section>
  );
};
