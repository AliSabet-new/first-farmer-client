import { Suspense } from "react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  ChatListPageShimmer,
  ChatListPageView,
} from "@/features/chat/components/chat-list-page.view";

export default function ChatsPage() {
  return (
    <>
      <Suspense fallback={<ChatListPageShimmer />}>
        <ChatListPageView />
      </Suspense>
      <MobileTabBarWithSuspense />
    </>
  );
}
