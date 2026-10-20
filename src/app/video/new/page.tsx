import { redirect } from "next/navigation";

/** Singular legacy path — keep in sync with next.config redirects. */
const VideoNewPage = () => {
  redirect("/videos/new");
};

export default VideoNewPage;
