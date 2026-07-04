const LEFT_NOTCH_CLIP_PATH =
  "M0 0 L0.04 0 C0.07 0 0.095 0.12 0.11 0.24 C0.125 0.38 0.14 0.55 0.18 0.55 C0.22 0.55 0.235 0.38 0.25 0.24 C0.265 0.12 0.29 0 0.32 0 L1 0 L1 1 L0 1 Z";

export const LeftNavNotchClip = () => {
  return (
    <svg width="0" height="0" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <defs>
        <clipPath id="left-nav-notch" clipPathUnits="objectBoundingBox">
          <path d={LEFT_NOTCH_CLIP_PATH} />
        </clipPath>
      </defs>
    </svg>
  );
};
