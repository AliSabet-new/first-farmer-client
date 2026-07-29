import { redirect } from "next/navigation";

export default function ProductsSpecialSalesRoutePage() {
  redirect("/special-sales?tab=products&hideBanner=true&hideTabs=true");
}
