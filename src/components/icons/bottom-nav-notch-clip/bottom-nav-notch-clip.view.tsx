const NOTCH_CLIP_PATH =
  "M0 0 L0.36 0 C0.39 0 0.415 0.12 0.43 0.24 C0.445 0.38 0.46 0.55 0.5 0.55 C0.54 0.55 0.555 0.38 0.57 0.24 C0.585 0.12 0.61 0 0.64 0 L1 0 L1 1 L0 1 Z";

export const BottomNavNotchClip = () => {
  return (
    <svg
      width="0"
      height="0"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <clipPath id="bottom-nav-notch" clipPathUnits="objectBoundingBox">
          <path d={NOTCH_CLIP_PATH} />
        </clipPath>
      </defs>
    </svg>
  );
};
