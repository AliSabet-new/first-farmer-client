"use client";

import { PhotoSlider } from "react-photo-view";

import "react-photo-view/dist/react-photo-view.css";

import { renderRichText } from "@/features/chat/api/rich-text";

export type ChatImageViewerItem = {
  src: string;
  caption?: string | null;
};

type ChatImageViewerProps = {
  images: ChatImageViewerItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

export const ChatImageViewer = ({ images, index, onIndexChange, onClose }: ChatImageViewerProps) => {
  const active = index >= 0 ? images[index] : null;

  return (
    <>
      <PhotoSlider
        images={images.map((item, key) => ({ src: item.src, key }))}
        visible={index >= 0}
        index={index >= 0 ? index : 0}
        onIndexChange={onIndexChange}
        onClose={onClose}
        maskOpacity={0.94}
        bannerVisible
      />

      {index >= 0 && active?.caption?.trim() ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[10000] flex justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <p className="pointer-events-auto max-w-md rounded-2xl bg-black/70 px-4 py-2.5 text-center text-sm leading-6 text-white shadow-lg backdrop-blur-sm">
            {renderRichText(active.caption)}
          </p>
        </div>
      ) : null}
    </>
  );
};
