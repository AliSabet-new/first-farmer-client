import { redirect } from "next/navigation";

import { profileRequestsPath } from "@/features/marketplace/marketplace-urls.utils";

/** Legacy notification deep-link → unified requests hub (خدمت). */
export default function ProfileServiceRequestsRedirectPage() {
  redirect(profileRequestsPath({ domain: "service" }));
}
