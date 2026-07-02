export const TrustSeals = () => {
  return (
    <div className="border-t pt-6">
      <h3 className="text-center text-base font-semibold leading-tight text-muted-foreground font-[snapp]">
        به ما اعتماد کن
      </h3>

      <div className="flex items-center justify-center gap-6 px-4">
        <a
          href="https://trustseal.enamad.ir/?id=625729&Code=Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu"
          target="_blank"
          rel="noopener noreferrer"
          referrerPolicy="origin"
          className="flex size-[70px] items-center justify-center transition-opacity hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://trustseal.enamad.ir/logo.aspx?id=625729&Code=Co86cvbc6HlJDGzH8ccvMdDNtqcOExmu"
            alt="ای‌نماد"
            width={60}
            height={60}
            className="size-[60px] object-contain"
          />
        </a>

        <button
          type="button"
          onClick={() => {
            window.open(
              "https://ecunion.ir/verify/avalkeshavarz.ir?token=112482768d39c9f807a8",
              "Popup",
              "toolbar=no,location=no,statusbar=no,menubar=no,scrollbars=1,resizable=0,width=300,height=300,top=30",
            );
          }}
          className="flex size-[70px] items-center justify-center transition-opacity hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQwIiBoZWlnaHQ9IjM2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KCTxwYXRoIGQ9Im0xMjAgMjQzbDk0LTU0IDAtMTA5IC05NCA1NCAwIDEwOSAwIDB6IiBmaWxsPSIjODA4Mjg1Ii8+Cgk8cGF0aCBkPSJtMTIwIDI1NGwtMTAzLTYwIDAtMTE5IDEwMy02MCAxMDMgNjAgMCAxMTkgLTEwMyA2MHoiIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS13aWR0aDo1O3N0cm9rZTojMDBhZWVmIi8+Cgk8cGF0aCBkPSJtMjE0IDgwbC05NC01NCAtOTQgNTQgOTQgNTQgOTQtNTR6IiBmaWxsPSIjMDBhZWVmIi8+Cgk8cGF0aCBkPSJtMjYgODBsMCAxMDkgOTQgNTQgMC0xMDkgLTk0LTU0IDAgMHoiIGZpbGw9IiM1ODU5NWIiLz4KCTxwYXRoIGQ9Im0xMjAgMTU3bDQ3LTI3IDAtMjMgLTQ3LTI3IC00NyAyNyAwIDU0IDQ3IDI3IDQ3LTI3IiBzdHlsZT0iZmlsbDpub25lO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2Utd2lkdGg6MTU7c3Ryb2tlOiNmZmYiLz4KCTx0ZXh0IHg9IjE1IiB5PSIzMDAiIGZvbnQtc2l6ZT0iMjVweCIgZm9udC1mYW1pbHk9IidCIFlla2FuJyIgc3R5bGU9ImZpbGw6IzI5Mjk1Mjtmb250LXdlaWdodDpib2xkIj7Yudi22Ygg2KfYqtit2KfYr9uM2Ycg2qnYtNmI2LHbjDwvdGV4dD4KCTx0ZXh0IHg9IjgiIHk9IjM0MyIgZm9udC1zaXplPSIyNXB4IiBmb250LWZhbWlseT0iJ0IgWWVrYW4nIiBzdHlsZT0iZmlsbDojMjkyOTUyO2ZvbnQtd2VpZ2h0OmJvbGQiPtqp2LPYqCDZiCDaqdin2LHZh9in24wg2YXYrNin2LLbjDwvdGV4dD4KPC9zdmc+"
            alt="نماد اعتماد الکترونیک"
            width={60}
            height={60}
            className="size-[60px] cursor-pointer object-contain"
          />
        </button>

        <a
          href="https://fars.irannsr.org/fa/page/104792-%D9%85%D8%B4%D8%A7%D9%87%D8%AF%D9%87-%D8%A7%D8%B9%D8%B6%D8%A7.html?ctp_id=1086&id=51811"
          target="_blank"
          rel="noopener noreferrer"
          className="flex size-[70px] items-center justify-center transition-opacity hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/trust/fars-it-senf.svg"
            alt="فارس آی‌تی سنف"
            width={60}
            height={60}
            className="size-[60px] object-contain"
          />
        </a>
      </div>
    </div>
  );
};
