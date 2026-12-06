import { BadgeCheck, Star } from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getProductReviews,
  hasVerifiedPurchase,
} from "@/lib/services/review.service";
import { formatDate } from "@/lib/utils";
import { ReviewForm } from "@/components/store/ReviewForm";
import { DeleteReviewButton } from "@/components/store/DeleteReviewButton";

export async function ProductReviewsSection({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId),
    getSessionUser(),
  ]);

  const canReview = user
    ? await hasVerifiedPurchase(user.id, productId)
    : false;

  const userReview = user
    ? reviews.find(
        (r) => typeof r.user === "object" && r.user._id === user.id
      )
    : undefined;

  return (
    <section className="space-y-6 border-t border-gray-200 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Customer Reviews</h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-gray-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-gray-900">
              {rating.toFixed(1)} out of 5
            </span>
            <span>&middot; {numReviews} reviews</span>
          </div>
        </div>
      </div>

      {canReview && (
        <ReviewForm
          productId={productId}
          existingRating={userReview?.rating}
          existingComment={userReview?.comment}
        />
      )}

      {!user && (
        <p className="text-sm text-gray-500">
          Sign in after your order is delivered to leave a verified review.
        </p>
      )}

      {user && !canReview && (
        <p className="text-sm text-gray-500">
          Reviews are available once you have a delivered order containing this
          product.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          No reviews yet.
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const author =
              typeof review.user === "object"
                ? review.user
                : { _id: review.user, name: "Customer" };
            const isOwner = user && (user.id === author._id || user.role === "ADMIN");

            return (
              <div
                key={review._id}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {author.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified Purchase
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-gray-200"
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-xs text-gray-400">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>
                  {isOwner && <DeleteReviewButton reviewId={review._id} />}
                </div>
                <p className="mt-3 text-sm text-gray-700">{review.comment}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
