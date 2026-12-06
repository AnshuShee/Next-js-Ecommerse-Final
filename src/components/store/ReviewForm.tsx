"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { upsertReviewAction } from "@/actions/review.actions";
import type { ActionResult } from "@/types";

interface ReviewFormProps {
  productId: string;
  existingRating?: number;
  existingComment?: string;
}

export function ReviewForm({
  productId,
  existingRating = 5,
  existingComment = "",
}: ReviewFormProps) {
  const [rating, setRating] = useState(existingRating);
  const [comment, setComment] = useState(existingComment);

  const boundAction = upsertReviewAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(boundAction, null);

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-5"
    >
      <h3 className="text-base font-semibold text-gray-900">
        {existingComment ? "Update Your Review" : "Write a Verified Review"}
      </h3>

      {state && !state.success && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.message}
        </div>
      )}
      {state?.success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          {state.message}
        </div>
      )}

      <div>
        <label
          htmlFor="review-rating"
          className="block text-sm font-medium text-gray-700"
        >
          Rating
        </label>
        <input type="hidden" name="rating" value={rating} />
        <div
          id="review-rating"
          className="mt-1.5 flex items-center gap-1"
          role="radiogroup"
          aria-label="Star rating"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} out of 5`}
              className="p-1"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="block text-sm font-medium text-gray-700"
        >
          Your Review
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby={
            state?.fieldErrors?.comment ? "review-comment-error" : undefined
          }
          placeholder="Share your experience with this product..."
          className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
        />
        {state?.fieldErrors?.comment && (
          <p
            id="review-comment-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {state.fieldErrors.comment[0]}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
      >
        {isPending
          ? "Saving..."
          : existingComment
          ? "Update Review"
          : "Submit Review"}
      </button>
    </form>
  );
}
