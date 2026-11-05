import { Toaster } from "sonner";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { SerwistProvider } from "@serwist/turbopack/react";

import { NetworkStatusBanner } from "@/components/network-status-banner";
import { QueryProvider } from "@/providers/query-provider";
import { SessionProvider } from "@/providers/session-provider";
import { AuthSessionKeepAlive } from "@/providers/auth-session-keep-alive";
import { AuthSessionBootstrap } from "@/providers/auth-session-bootstrap";
import { AuthNetworkRecovery } from "@/providers/auth-network-recovery";
import { AuthProfileWarmup } from "@/providers/auth-profile-warmup";
import { SocketProvider } from "@/providers/socket-provider";
import { NavigationHistoryRoot } from "@/providers/navigation-history-root";
import { ChatRealtimeProvider } from "@/features/chat/hooks/chat-realtime-provider";
import { PushPermissionPrompt } from "@/features/push/push-permission-prompt.view";
import { getServerHasSession } from "@/lib/auth-session.server";

import { snapp, kalameh, iransans } from "@/lib/fonts";

export { metadata, viewport } from "@/config";

import "@/app/globals.css";
import "@/styles/app-interaction.css";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hasSession = await getServerHasSession();

  return (
    <html lang="fa" dir="rtl">
      <head>
        <link
          rel="preload"
          as="image"
          href="/icons/active-logo-nav.webp"
          type="image/webp"
        />
        <link
          rel="preload"
          as="image"
          href="/static-banners/banner-shimmer.webp"
          type="image/webp"
        />
      </head>
      <body
        className={`antialiased ${snapp.className} ${kalameh.className} ${iransans.className} font-[iransans]`}
      >
        <SerwistProvider swUrl="/serwist/sw.js">
          <SessionProvider initialHasSession={hasSession}>
            <NuqsAdapter>
              <QueryProvider>
                <NavigationHistoryRoot>
                  <NetworkStatusBanner />
                  <AuthSessionBootstrap />
                  <AuthNetworkRecovery />
                  <AuthProfileWarmup />
                  <AuthSessionKeepAlive />
                  <SocketProvider>
                    <ChatRealtimeProvider>
                      {children}
                      <PushPermissionPrompt />
                      <Toaster position="top-right" />
                    </ChatRealtimeProvider>
                  </SocketProvider>
                </NavigationHistoryRoot>
              </QueryProvider>
            </NuqsAdapter>
          </SessionProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
