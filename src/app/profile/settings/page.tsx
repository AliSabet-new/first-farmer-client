import { redirect } from "next/navigation";

const ProfileSettingsRedirectPage = () => {
  redirect("/profile/update");
};

export default ProfileSettingsRedirectPage;
