/** Lightweight client analytics — privacy-safe custom events only. */
export function trackCompareEvent(
  name:
    | "market_tab_opened"
    | "commodity_search_submitted"
    | "commodity_selected"
    | "compare_resolve_routed"
    | "compare_clarify_shown"
    | "compare_clarify_chosen"
    | "compare_handoff_bounce"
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

const HANDOFF_BOUNCE_KEY = "ak.compare.handoff.bounce";

/** Mark a handoff so returning to /compare within ~30s counts as bounce. */
export function markCompareHandoff(payload: {
  q: string;
  lane?: string;
  confidence?: string;
}) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      HANDOFF_BOUNCE_KEY,
      JSON.stringify({ ...payload, at: Date.now() }),
    );
  } catch {
    // ignore
  }
}

/** Call on compare home mount — logs bounce if handoff was recent. */
export function consumeCompareHandoffBounce() {
  if (typeof window === "undefined") return;
  try {
    const raw = sessionStorage.getItem(HANDOFF_BOUNCE_KEY);
    if (!raw) return;
    sessionStorage.removeItem(HANDOFF_BOUNCE_KEY);
    const parsed = JSON.parse(raw) as {
      q?: string;
      lane?: string;
      confidence?: string;
      at?: number;
    };
    if (!parsed.at || Date.now() - parsed.at > 30_000) return;
    trackCompareEvent("compare_handoff_bounce", {
      q: parsed.q,
      lane: parsed.lane,
      confidence: parsed.confidence,
    });
  } catch {
    // ignore
  }
}
