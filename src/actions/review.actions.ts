"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import { deleteReview, upsertReview } from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review";
import type { ActionResult } from "@/types";

export async function upsertReviewAction(
  productId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please sign in to submit a review" };
  }

  const parsed = reviewSchema.safeParse({
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await upsertReview(
      user.id,
      productId,
      parsed.data.rating,
      parsed.data.comment
    );
    if (!res.ok) {
      return { success: false, message: res.message };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review saved successfully" };
  } catch {
    return { success: false, message: "Failed to save review" };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required" };
  }

  try {
    const res = await deleteReview(reviewId, user.id, user.role);
    if (!res.ok) {
      return { success: false, message: res.message };
    }

    revalidatePath(`/products/${res.productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review deleted" };
  } catch {
    return { success: false, message: "Failed to delete review" };
  }
}
