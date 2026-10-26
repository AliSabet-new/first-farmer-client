"use client";

/**
 * Register drawers are hosted globally via `ApplyDrawerHost` + `?apply=` (nuqs).
 * Kept as a no-op mount point so `/services?apply=supplier|service` deep links
 * still resolve on this route without duplicate sheets.
 */
export const ServicesApplyQuery = () => null;
