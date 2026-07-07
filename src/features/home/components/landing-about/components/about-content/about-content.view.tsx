"use client";

import type { LandingAboutItem } from "@/features/home/components/landing-about/api/landing-about.types";

type AboutContentProps = {
  item: LandingAboutItem;
};

export const AboutContent = ({ item }: AboutContentProps) => {
  const hasHeading = Boolean(item.title || item.subtitle);
  const hasBody = Boolean(item.body);

  return (
    <>
      {(hasHeading || hasBody) && (
        <div className="mt-5 px-3 pb-5">
          {hasHeading && (
            <div className="flex items-center justify-center gap-2 whitespace-nowrap text-center">
              {item.title && (
                <h2
                  style={{ fontSize: "15px" }}
                  className="text-center font-bold"
                >
                  {item.title}
                </h2>
              )}
              {item.subtitle && (
                <p
                  style={{ fontSize: "15px" }}
                  className="relative text-center font-bold"
                >
                  {item.subtitle}
                </p>
              )}
            </div>
          )}

          {hasBody && (
            <div className="flex flex-col justify-center gap-2 text-justify">
              <p>{item.body}</p>
            </div>
          )}
        </div>
      )}
    </>
  );
};
