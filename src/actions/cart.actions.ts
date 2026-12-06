"use server";

import { getSessionUser } from "@/lib/auth-helpers";
import { getUserCart, syncUserCart } from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart";
import type { ActionResult, CartItemDTO } from "@/types";

export async function getCartAction(): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Not authenticated" };
  }

  try {
    const items = await getUserCart(user.id);
    return { success: true, message: "Cart loaded", data: items };
  } catch {
    return { success: false, message: "Failed to load cart" };
  }
}

export async function syncCartAction(
  items: { productId: string; variant: string; quantity: number }[],
  mode: "merge" | "replace" = "merge"
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Not authenticated" };
  }

  const parsed = cartSyncSchema.safeParse({ items, mode });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid cart items",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const synced = await syncUserCart(
      user.id,
      parsed.data.items,
      parsed.data.mode
    );
    return { success: true, message: "Cart synced", data: synced };
  } catch {
    return { success: false, message: "Failed to sync cart" };
  }
}
