import { redirect } from "next/navigation";

/** Service hub lives on /profile now — keep manage/edit/complete routes. */
export default function ProfileServicePage() {
  redirect("/profile");
}
