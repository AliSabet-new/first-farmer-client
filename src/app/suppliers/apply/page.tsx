import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Legacy apply URL → kind-specific *-suppliers/apply */
export default async function LegacySupplierApplyRedirect({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const kindRaw = params.kind;
  const kind = Array.isArray(kindRaw) ? kindRaw[0] : kindRaw;
  const applicationIdRaw = params.applicationId;
  const applicationId = Array.isArray(applicationIdRaw)
    ? applicationIdRaw[0]
    : applicationIdRaw;

  const base =
    kind === "INPUTS"
      ? "/inputs-suppliers/apply"
      : kind === "EQUIPMENT"
        ? "/equipment-suppliers/apply"
        : "/product-suppliers/apply";

  const query = new URLSearchParams();
  if (applicationId) query.set("applicationId", applicationId);
  const qs = query.toString();
  redirect(qs ? `${base}?${qs}` : base);
}
