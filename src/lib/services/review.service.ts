import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import type { ReviewDTO, UserRole } from "@/types";

async function recalculateProductRating(productId: string) {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].numReviews,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      rating: 0,
      numReviews: 0,
    });
  }
}

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => {
    const obj = d as unknown as Record<string, unknown>;
    const rawUser = obj.user as Record<string, unknown> | string;
    return {
      _id: String(obj._id),
      product: String(obj.product),
      user:
        rawUser && typeof rawUser === "object"
          ? {
              _id: String(rawUser._id),
              name: String(rawUser.name ?? "Customer"),
              image: rawUser.image ? String(rawUser.image) : undefined,
            }
          : String(rawUser),
      rating: Number(obj.rating),
      comment: String(obj.comment),
      createdAt: new Date(obj.createdAt as string).toISOString(),
      updatedAt: new Date(obj.updatedAt as string).toISOString(),
    };
  });
}

export async function hasVerifiedPurchase(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }
  await connectToDatabase();
  const exists = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  return Boolean(exists);
}

export async function upsertReview(
  userId: string,
  productId: string,
  rating: number,
  comment: string
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { ok: false, status: 404, message: "Product not found" };
  }

  await connectToDatabase();
  const verified = await hasVerifiedPurchase(userId, productId);
  if (!verified) {
    return {
      ok: false,
      status: 403,
      message: "Only customers who have received this product can leave a review",
    };
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { rating, comment },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(productId);
  return { ok: true };
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  actorRole: UserRole
): Promise<
  { ok: true; productId: string } | { ok: false; status: number; message: string }
> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false, status: 404, message: "Review not found" };
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found" };
  }

  if (actorRole !== "ADMIN" && review.user.toString() !== actorId) {
    return { ok: false, status: 403, message: "Forbidden" };
  }

  const productId = review.product.toString();
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);
  return { ok: true, productId };
}
