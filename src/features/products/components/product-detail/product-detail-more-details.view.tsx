"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type ProductDetailMoreDetailsProps = {
  voiceUrl?: string | null;
};

export const ProductDetailMoreDetails = ({ voiceUrl }: ProductDetailMoreDetailsProps) => {
  const hasVoice = Boolean(voiceUrl);

  return (
    <div className="mt-2 w-full px-1">
      <Accordion type="single" collapsible className="rounded-md border bg-transparent">
        <AccordionItem value="more-details" className="border-none px-3">
          <AccordionTrigger className="py-3 text-sm font-bold text-neutral-800 hover:no-underline">
            جزییات بیشتر
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex w-full flex-row flex-wrap items-start justify-between rounded-md border-2 p-3 text-sm font-bold text-neutral-700">
              {hasVoice ? (
                <audio controls className="w-full" src={voiceUrl!}>
                  مرورگر شما پخش صدا را پشتیبانی نمی‌کند.
                </audio>
              ) : (
                <span className="text-[13.5px] font-normal text-gray-500">
                  توضیحات بیشتری وجود ندارد
                </span>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
