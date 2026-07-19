import { redirect } from "next/navigation";

type LegacyMapPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

/** Legacy map URL — keep working by redirecting into kind-specific maps. */
export default async function EquipmentMapLegacyPage({ searchParams }: LegacyMapPageProps) {
  const params = (await searchParams) ?? {};
  const kindRaw = params.equipmentKind;
  const kind = Array.isArray(kindRaw) ? kindRaw[0] : kindRaw;
  const focusRaw = params.focus;
  const focus = Array.isArray(focusRaw) ? focusRaw[0] : focusRaw;

  const slug = kind === "COMBINE" ? "combine" : "drone";
  const query = focus ? `?focus=${encodeURIComponent(focus)}` : "";
  redirect(`/equipment/${slug}/map${query}`);
}
