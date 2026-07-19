import { redirect } from "next/navigation";

/** Legacy hub — drone and combine are separate destinations now. */
export default function EquipmentIndexPage() {
  redirect("/equipment/drone");
}
