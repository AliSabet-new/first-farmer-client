import { Suspense } from "react";
import { redirect } from "next/navigation";

import { ReferralInvitePageView } from "@/features/referral/components/referral-invite-page.view";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { getServerHasSession } from "@/lib/auth-session.server";

export const dynamic = "force-dynamic";

export default async function ProfileInvitePage() {
  if (!(await getServerHasSession())) {
    redirect(withReturnQuery("/auth/signin", "/profile/invite"));
  }

  return (
    <Suspense fallback={null}>
      <ReferralInvitePageView />
    </Suspense>
  );
}
