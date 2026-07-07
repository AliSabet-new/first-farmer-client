import { redirect } from "next/navigation";

const ProfileNotificationSettingsRedirectPage = () => {
  redirect("/profile/update#notifications");
};

export default ProfileNotificationSettingsRedirectPage;
