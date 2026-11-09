import { redirect } from "next/navigation";

/** Businesses are listed on /profile. This route is no longer a step. */
export default function ProfileBusinessPage() {
  redirect("/profile");
}
