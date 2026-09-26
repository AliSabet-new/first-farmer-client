import { Image } from "@/components/app-image";
import {
  ECUNION_TRUST_LOGO_SRC,
  ECUNION_VERIFY_URL,
  FARS_IT_SENF_URL,
} from "@/components/app-header/config";
import { cn } from "@/lib/utils";

const ENAMAD_HTML =
  "<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=625729&Code=Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=625729&Code=Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu' alt='' style='cursor:pointer' code='Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu'></a>";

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
        <div
          className="flex size-[70px] items-center justify-center rounded-2xl bg-gray-50 [&_img]:size-[60px] [&_img]:object-contain"
          dangerouslySetInnerHTML={{ __html: ENAMAD_HTML }}
        />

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
