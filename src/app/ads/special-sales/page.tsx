import { redirect } from "next/navigation";

export default function AdsSpecialSalesRedirectPage() {
  redirect("/special-sales?tab=ads");
}
