"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  addItem: (item: CartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: CartItemDTO[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),

      addItem: (newItem) => {
        if (newItem.stock <= 0) return;
        const current = get().items;
        const idx = current.findIndex(
          (i) =>
            i.productId === newItem.productId && i.variant === newItem.variant
        );

        if (idx > -1) {
          const existing = current[idx];
          const maxStock = Math.max(1, newItem.stock);
          const nextQty = Math.min(
            existing.quantity + newItem.quantity,
            maxStock
          );
          const updated = [...current];
          updated[idx] = {
            ...existing,
            price: newItem.price,
            stock: newItem.stock,
            image: newItem.image,
            name: newItem.name,
            quantity: nextQty,
          };
          set({ items: updated });
        } else {
          const clampedQty = Math.max(
            1,
            Math.min(newItem.quantity, newItem.stock)
          );
          set({ items: [...current, { ...newItem, quantity: clampedQty }] });
        }
      },

      removeItem: (productId, variant) => {
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        });
      },

      increaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((item) => {
            if (item.productId === productId && item.variant === variant) {
              const nextQty = Math.min(item.quantity + 1, item.stock);
              return { ...item, quantity: nextQty };
            }
            return item;
          }),
        });
      },

      decreaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((item) => {
            if (item.productId === productId && item.variant === variant) {
              const nextQty = Math.max(1, item.quantity - 1);
              return { ...item, quantity: nextQty };
            }
            return item;
          }),
        });
      },

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),
    }),
    {
      name: "novamart-cart-storage",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
