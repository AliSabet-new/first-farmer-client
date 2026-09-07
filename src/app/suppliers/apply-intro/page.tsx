import { redirect } from "next/navigation";

/** Legacy bookmark — intro pages removed; open supplier kind picker on services. */
export default function SupplierApplyIntroRedirect() {
  redirect("/services?apply=supplier");
}
