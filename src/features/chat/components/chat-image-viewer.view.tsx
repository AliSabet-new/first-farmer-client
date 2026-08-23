"use client";

import { PhotoSlider } from "react-photo-view";

import "react-photo-view/dist/react-photo-view.css";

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
  return (
    <PhotoSlider
      images={images.map((item, key) => ({ src: item.src, key }))}
      visible={index >= 0}
      index={index >= 0 ? index : 0}
      onIndexChange={onIndexChange}
      onClose={onClose}
      maskOpacity={0.94}
      bannerVisible={false}
    />
  );
};
