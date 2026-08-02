import { Suspense } from "react";

import { ChatListPageView } from "@/features/chat/components/chat-list-page.view";

export default function ChatsPage() {
  return (
    <Suspense fallback={null}>
      <ChatListPageView />
    </Suspense>
  );
}
