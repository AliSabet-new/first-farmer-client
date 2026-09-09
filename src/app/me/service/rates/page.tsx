import { redirect } from "next/navigation";

import { PROFILE_SERVICE_PATH } from "@/features/service-providers/service-providers.routes";

/** Rate cards removed — pricing is via bids on requests. */
export default function ServiceRatesManagePage() {
  redirect(PROFILE_SERVICE_PATH);
}
