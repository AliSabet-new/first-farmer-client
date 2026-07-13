import { Toaster } from "sonner";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { QueryProvider } from "@/providers/query-provider";
import { SocketProvider } from "@/providers/socket-provider";
import { ChatRealtimeProvider } from "@/features/chat/hooks/chat-realtime-provider";

import { snapp, kalameh } from "@/lib/fonts";

export { metadata, viewport } from "@/config";

import "@/app/globals.css";
import "@/styles/app-interaction.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body
        className={`antialiased ${snapp.className} ${kalameh.className} font-[kalameh]`}
      >
        <NuqsAdapter>
          <QueryProvider>
            <SocketProvider>
              <ChatRealtimeProvider>
                {children}
                <Toaster position="top-right" />
              </ChatRealtimeProvider>
            </SocketProvider>
          </QueryProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
