"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartAction } from "@/actions/cart.actions";

export function CartSyncManager() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "authenticated" && session?.user?.id) {
      const userId = session.user.id;
      if (syncedUserRef.current === userId) return;
      syncedUserRef.current = userId;

      const localItems = useCartStore.getState().items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }));

      syncCartAction(localItems, "merge").then((res) => {
        if (res.success && res.data) {
          setItems(res.data);
        }
      });
    } else if (status === "unauthenticated") {
      syncedUserRef.current = null;
    }
  }, [status, session?.user?.id, hasHydrated, setItems]);

  return null;
}
