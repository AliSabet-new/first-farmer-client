export type ConversationKind = "DIRECT" | "GROUP" | "LISTING" | "SUPPORT" | "BROADCAST";
export type ConversationContextType = "NONE" | "CLASSIFIED" | "OWNER_PRODUCT";
export type MessageKind = "TEXT" | "SYSTEM" | "ATTACHMENT" | "LISTING_CARD";

export type ConversationPeer = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
};

export type ConversationContext = {
  id: number;
  title: string | null;
};

export type InboxConversation = {
  conversationId: number;
  publicId: string;
  kind: ConversationKind;
  title: string | null;
  avatarPath: string | null;
  contextType: ConversationContextType;
  contextId: number | null;
  lastMessageId: number | null;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  memberCount: number;
  unreadCount: number;
  isPinned: boolean;
  lastReadMessageId: number | null;
  notificationLevel: string;
  mutedUntil: string | null;
  joinedAt: string;
  peer: ConversationPeer | null;
  context: ConversationContext | null;
};

export type ConversationMember = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  role: string;
  isSelf: boolean;
};

export type ConversationDetail = InboxConversation & {
  messageCount: number;
  createdAt: string;
  members: ConversationMember[];
  role: string;
};

export type MessageAttachment = {
  filePath: string;
  fileName: string;
  mimeType: string;
  size: number;
};

export type ChatMessage = {
  id: number;
  senderUserId: number | null;
  kind: MessageKind;
  body: string | null;
  metadata: (Record<string, unknown> & Partial<MessageAttachment>) | null;
  replyToId: number | null;
  clientMessageId: string | null;
  editedAt: string | null;
  createdAt: string;
  /** client-only: optimistic send state */
  pending?: boolean;
  failed?: boolean;
};

export type MessagesCursor = {
  oldestId: number | null;
  newestId: number | null;
  hasMoreBefore: boolean;
  hasMoreAfter: boolean;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type InboxApiResponse = {
  status: string;
  message: string;
  data: { data: InboxConversation[]; pagination: Pagination };
};

export type ConversationDetailApiResponse = {
  status: string;
  message: string;
  data: ConversationDetail;
};

export type MessagesApiResponse = {
  status: string;
  message: string;
  data: { data: ChatMessage[]; cursor: MessagesCursor };
};

export type MessageApiResponse = {
  status: string;
  message: string;
  data: ChatMessage;
};

export type UnreadCountApiResponse = {
  status: string;
  message: string;
  data: { unread: number };
};

export type ConversationRealtimeMessage = {
  publicId: string;
  message: ChatMessage;
};

export type ConversationRealtimeRead = {
  publicId: string;
  lastReadMessageId: number;
  unreadCount: number;
};

export type ConversationRealtimeTyping = {
  publicId: string;
  userId: number;
  isTyping: boolean;
};
