"use client";

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";
import { CartSyncManager } from "@/components/CartSyncManager";

export function Providers({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session | null;
}) {
  return (
    <SessionProvider session={session}>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
