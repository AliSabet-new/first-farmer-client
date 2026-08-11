import { Image } from "@/components/app-image";
import {
  ECUNION_TRUST_LOGO_SRC,
  ECUNION_VERIFY_URL,
  ENAMAD_LOGO_URL,
  ENAMAD_VERIFY_URL,
  FARS_IT_SENF_URL,
} from "@/components/app-header/config";
import { cn } from "@/lib/utils";

type TrustSealsProps = {
  className?: string;
};

export const TrustSeals = ({ className }: TrustSealsProps) => {
  return (
    <div className={cn("border-t border-gray-100 pt-6", className)}>
      <h3 className="text-center text-base font-semibold leading-tight text-muted-foreground font-[snapp]">
        به ما اعتماد کن
      </h3>

      <div className="mt-4 flex items-center justify-center gap-6 px-4">
        <a
          href={ENAMAD_VERIFY_URL}
          target="_blank"
          rel="noopener noreferrer"
          referrerPolicy="origin"
          className="flex size-[70px] items-center justify-center rounded-2xl bg-gray-50 transition hover:bg-gray-100 hover:opacity-90"
        >
          <Image
            src={ENAMAD_LOGO_URL}
            alt="ای‌نماد"
            width={60}
            height={60}
            unoptimized
            className="size-[60px] object-contain"
          />
        </a>

        <button
          type="button"
          onClick={() => {
            window.open(
              ECUNION_VERIFY_URL,
              "Popup",
              "toolbar=no,location=no,statusbar=no,menubar=no,scrollbars=1,resizable=0,width=300,height=300,top=30",
            );
          }}
          className="flex size-[70px] items-center justify-center rounded-2xl bg-gray-50 transition hover:bg-gray-100 hover:opacity-90"
        >
          <Image
            src={ECUNION_TRUST_LOGO_SRC}
            alt="نماد اعتماد الکترونیک"
            width={60}
            height={60}
            unoptimized
            className="size-[60px] cursor-pointer object-contain"
          />
        </button>

        <a
          href={FARS_IT_SENF_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex size-[70px] items-center justify-center rounded-2xl bg-gray-50 transition hover:bg-gray-100 hover:opacity-90"
        >
          <Image
            src="/trust/fars-it-senf.svg"
            alt="فارس آی‌تی سنف"
            width={60}
            height={60}
            unoptimized
            className="size-[60px] object-contain"
          />
        </a>
      </div>
    </div>
  );
};
