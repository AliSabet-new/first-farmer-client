import { redirect } from "next/navigation";

export default function LegacyServicePresenceRedirect() {
  redirect("/me/service/presence");
}
