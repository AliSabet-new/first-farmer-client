/** Outer box — inner story (3.35rem) + ring padding/border, badge overflow included */
export const STORY_RING_BOX_PX = 70;
export const STORY_RING_STROKE = 3;
export const STORY_RING_RADIUS = 31;
export const STORY_BADGE_PX = 34;

const RING_CIRCUMFERENCE = 2 * Math.PI * STORY_RING_RADIUS;
/** Arc gap in the ring where the badge sits */
const RING_GAP = 30;

export const STORY_RING_DASH = `${Math.round(RING_CIRCUMFERENCE - RING_GAP)} ${RING_GAP}`;

/** Rotate the ring gap to ~2 o'clock */
export const STORY_RING_GAP_ROTATION = -52;

/**
 * Place badge centre on the ring stroke at `angleDeg` clockwise from 12 o'clock.
 */
export const getBadgePlacement = (angleDeg: number) => {
  const center = STORY_RING_BOX_PX / 2;
  const rad = (angleDeg * Math.PI) / 180;
  const ringCenterRadius = STORY_RING_RADIUS;

  const badgeCenterX = center + ringCenterRadius * Math.sin(rad);
  const badgeCenterY = center - ringCenterRadius * Math.cos(rad);

  return {
    left: badgeCenterX - STORY_BADGE_PX / 2,
    top: badgeCenterY - STORY_BADGE_PX / 2,
  };
};
