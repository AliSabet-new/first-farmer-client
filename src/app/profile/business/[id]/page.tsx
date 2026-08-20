import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ProfileBusinessManagePageView } from "@/features/businesses/profile-business-manage-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileBusinessManagePage({ params }: PageProps) {
  const { id } = await params;
  const businessId = Number(id);
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <ProfileBusinessManagePageView businessId={Number.isFinite(businessId) ? businessId : 0} />
    </Suspense>
  );
}
