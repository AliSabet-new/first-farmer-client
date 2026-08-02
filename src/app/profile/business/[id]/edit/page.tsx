import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { ProfileBusinessEditPageView } from "@/features/businesses/profile-business-edit-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileBusinessEditPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <ProfileBusinessEditPageView businessId={Number(id)} />
    </Suspense>
  );
}
