import { redirect } from "next/navigation";

export default function LegacyServiceOfferingsRedirect() {
  redirect("/me/service/rates");
}
