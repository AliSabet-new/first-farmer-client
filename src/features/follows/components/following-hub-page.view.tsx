"use client";

// Hidden until business APIs are ready
// import { parseAsStringLiteral, useQueryState } from "nuqs";
// import { BusinessFollowingListPageView } from "@/features/business-follows/components/business-following-list-page.view";
import { FollowListPageView } from "@/features/follows/components/follow-list-page.view";

// const tabParser = parseAsStringLiteral(["people", "businesses"] as const).withDefault(
//   "people",
// );

type FollowingHubPageViewProps = {
  userId?: number;
  title?: string;
};

export const FollowingHubPageView = ({
  userId,
  title = "دنبال‌شونده‌های من",
}: FollowingHubPageViewProps) => {
  // Hidden until business APIs are ready
  // const [tab] = useQueryState("tab", tabParser);
  // if (tab === "businesses") {
  //   return (
  //     <BusinessFollowingListPageView
  //       userId={userId}
  //       title={title}
  //       showTabs
  //     />
  //   );
  // }

  return (
    <FollowListPageView
      kind="following"
      userId={userId}
      title={title}
      // showFollowingTabs
    />
  );
};
