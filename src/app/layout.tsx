import { Toaster } from "sonner";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { SerwistProvider } from "@serwist/turbopack/react";

import { NetworkStatusBanner } from "@/components/network-status-banner";
import { QueryProvider } from "@/providers/query-provider";
import { DurableQueryCacheProvider } from "@/providers/durable-query-cache-provider";
import { SessionProvider } from "@/providers/session-provider";
import { AuthSessionKeepAlive } from "@/providers/auth-session-keep-alive";
import { AuthSessionBootstrap } from "@/providers/auth-session-bootstrap";
import { AuthNetworkRecovery } from "@/providers/auth-network-recovery";
import { DeferredRealtimeShell } from "@/providers/deferred-realtime-shell.view";
import { NavigationHistoryRoot } from "@/providers/navigation-history-root";
import { EntryChannelShell } from "@/features/entry-channel/entry-channel-shell.view";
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
      <body
        dir="rtl"
        className={`antialiased ${snapp.className} ${kalameh.className} ${iransans.className} font-[iransans]`}
      >
        <SerwistProvider swUrl="/serwist/sw.js">
          <SessionProvider initialHasSession={hasSession}>
            <NuqsAdapter>
              <QueryProvider>
                <DurableQueryCacheProvider>
                  <NavigationHistoryRoot>
                    <NetworkStatusBanner />
                    <AuthSessionBootstrap />
                    <AuthNetworkRecovery />
                    <AuthSessionKeepAlive />
                    <EntryChannelShell />
                    <DeferredRealtimeShell>
                      {children}
                      <Toaster dir="rtl" position="top-right" />
                    </DeferredRealtimeShell>
                  </NavigationHistoryRoot>
                </DurableQueryCacheProvider>
              </QueryProvider>
            </NuqsAdapter>
          </SessionProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
