"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import { placeOrder, updateOrderStatus } from "@/lib/services/order.service";
import {
  checkoutSchema,
  orderStatusUpdateSchema,
  type CheckoutInput,
} from "@/lib/validations/order";
import type { ActionResult, OrderStatus } from "@/types";

export async function placeOrderAction(
  values: CheckoutInput
): Promise<ActionResult<{ orderId: string }>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please sign in to place an order" };
  }

  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping details",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId: string | null = null;

  try {
    const result = await placeOrder(user.id, parsed.data);
    if (!result.ok) {
      return { success: false, message: result.message };
    }
    createdOrderId = result.order._id;
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/products");
  } catch {
    return {
      success: false,
      message: "Failed to place order. Please try again.",
    };
  }

  if (createdOrderId) {
    redirect(`/orders/${createdOrderId}/success`);
  }

  return { success: false, message: "Failed to place order" };
}

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note?: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required" };
  }

  const parsed = orderStatusUpdateSchema.safeParse({ status: nextStatus, note });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update payload",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await updateOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: user.role,
      note: parsed.data.note,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order status updated to ${parsed.data.status}`,
    };
  } catch {
    return { success: false, message: "Failed to update order status" };
  }
}
