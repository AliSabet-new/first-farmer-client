import { redirect } from "next/navigation";

import { serviceJobsPath } from "@/features/service-providers";

export default function MeServiceRequestsPage() {
  redirect(serviceJobsPath("incoming"));
}
