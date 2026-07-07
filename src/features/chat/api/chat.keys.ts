export const chatKeys = {
  all: ["chat"] as const,
  inbox: () => ["chat", "inbox"] as const,
  unread: () => ["chat", "unread-count"] as const,
  detail: (publicId: string) => ["chat", "conversation", publicId] as const,
  messages: (publicId: string) => ["chat", "messages", publicId] as const,
};
