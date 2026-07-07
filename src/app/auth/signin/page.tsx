import { redirect } from "next/navigation";

import { SignInPageView } from "@/features/auth/signin-page.view";
import { getServerVerifiedAccessSession } from "@/lib/auth-session.server";

export default async function SignInPage() {
  const session = await getServerVerifiedAccessSession();

  if (session) {
    redirect("/");
  }

  return <SignInPageView />;
}
