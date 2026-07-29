import { redirect } from "next/navigation";

export default function AdsSpecialSalesRoutePage() {
  redirect("/special-sales?tab=ads&hideBanner=true&hideTabs=true");
}
