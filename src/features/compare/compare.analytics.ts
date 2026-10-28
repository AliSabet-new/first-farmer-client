/** Lightweight client analytics — privacy-safe custom events only. */
export function trackCompareEvent(
  name:
    | "market_tab_opened"
    | "commodity_search_submitted"
    | "commodity_selected"
    | "compare_resolve_routed"
    | "marketplace_pulse_opened"
    | "market_history_range_changed"
    | "offer_opened"
    | "recommendation_clicked"
    | "offer_added_to_comparison"
    | "comparison_opened"
    | "watchlist_add_attempted"
    | "watchlist_item_added",
  payload?: Record<string, string | number | boolean | undefined>,
) {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(
      new CustomEvent("avalkeshavarz:analytics", {
        detail: { name, payload: payload ?? {}, at: Date.now() },
      }),
    );
  } catch {
    // ignore
  }
}
