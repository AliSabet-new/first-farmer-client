import { ChatConversationPageView } from "@/features/chat/components/chat-conversation-page.view";

type PageProps = {
  params: Promise<{ publicId: string }>;
};

export default async function ChatConversationPage({ params }: PageProps) {
  const { publicId } = await params;
  return <ChatConversationPageView publicId={publicId} />;
}
