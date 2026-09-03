import { InputsSuppliersLayoutShell } from "@/app/inputs-suppliers/inputs-suppliers-layout-shell";

export default function InputsSuppliersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <InputsSuppliersLayoutShell>{children}</InputsSuppliersLayoutShell>;
}
