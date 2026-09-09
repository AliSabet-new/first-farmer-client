import { redirect } from "next/navigation";

import { PROFILE_SERVICE_PATH } from "@/features/service-providers/service-providers.routes";

/** Incoming service inbox lives in the service dashboard, not a global jobs tab. */
export default function LegacyBusinessServiceRequestsPage() {
  redirect(PROFILE_SERVICE_PATH);
}
