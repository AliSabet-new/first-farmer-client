import { redirect } from "next/navigation";

/** Legacy bookmark — intro pages removed; open apply category picker on hub. */
export default function ServiceProviderApplyIntroRedirect() {
  redirect("/service-providers?apply=service");
}
