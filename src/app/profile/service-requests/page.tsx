import { redirect } from "next/navigation";

import { profileServiceRequestsPath } from "@/features/marketplace/marketplace-urls.utils";

/** Legacy notification deep-link → service requests page. */
export default function ProfileServiceRequestsRedirectPage() {
  redirect(profileServiceRequestsPath());
}
