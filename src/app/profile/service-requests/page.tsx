import { redirect } from "next/navigation";

import { serviceJobsPath } from "@/features/service-providers/service-providers.routes";

/** Legacy notification deep-link → jobs inbox */
export default function ProfileServiceRequestsRedirectPage() {
  redirect(serviceJobsPath("mine"));
}
