import { redirect } from "next/navigation";

export default function LegacyServiceCalendarRedirect() {
  redirect("/me/service/calendar");
}
