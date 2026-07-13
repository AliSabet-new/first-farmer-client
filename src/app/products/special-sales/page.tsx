import { redirect } from "next/navigation";

export default function ProductsSpecialSalesRedirectPage() {
  redirect("/special-sales?tab=products");
}
