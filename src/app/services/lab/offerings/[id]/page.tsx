import { redirect } from "next/navigation";

/** Legacy offering detail — redirect to category directory. */
export default function ServicesLabOfferingDetailPage() {
  redirect("/services/lab");
}
