import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { AdCreatePageView } from "@/features/ads/create/ad-create-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileAdEditPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <AdCreatePageView editAdId={Number(id)} />
    </Suspense>
  );
}
