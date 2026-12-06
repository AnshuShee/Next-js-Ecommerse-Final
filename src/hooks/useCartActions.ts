"use client";

import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartAction } from "@/actions/cart.actions";
import type { CartItemDTO } from "@/types";

export function useCartActions() {
  const { status } = useSession();
  const store = useCartStore();

  const persistIfAuthenticated = async () => {
    if (status === "authenticated") {
      const latest = useCartStore.getState().items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }));
      await syncCartAction(latest, "replace");
    }
  };

  const addItem = async (item: CartItemDTO) => {
    store.addItem(item);
    await persistIfAuthenticated();
  };

  const removeItem = async (productId: string, variant: string) => {
    store.removeItem(productId, variant);
    await persistIfAuthenticated();
  };

  const increaseQuantity = async (productId: string, variant: string) => {
    store.increaseQuantity(productId, variant);
    await persistIfAuthenticated();
  };

  const decreaseQuantity = async (productId: string, variant: string) => {
    store.decreaseQuantity(productId, variant);
    await persistIfAuthenticated();
  };

  const clearCart = async () => {
    store.clearCart();
    await persistIfAuthenticated();
  };

  return {
    items: store.items,
    hasHydrated: store.hasHydrated,
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
