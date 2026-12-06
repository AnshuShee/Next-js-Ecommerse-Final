import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { formatDate } from "@/lib/utils";
import { DeleteReviewButton } from "@/components/store/DeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();
  const reviews = await Review.find({})
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        Reviews ({reviews.length})
      </h1>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No reviews yet.
          </div>
        ) : (
          reviews.map((r) => {
            const userObj = r.user as unknown as { name?: string; email?: string };
            const prodObj = r.product as unknown as { _id?: unknown; name?: string };
            return (
              <div
                key={r._id.toString()}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-900">
                      {userObj?.name ?? "User"}
                    </span>
                    <span className="text-xs text-slate-500">
                      on{" "}
                      <Link
                        href={`/products/${String(prodObj?._id ?? "")}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {prodObj?.name ?? "Product"}
                      </Link>
                    </span>
                  </div>
                  <p className="text-xs text-amber-600 font-semibold">
                    Rating: {r.rating} / 5 &middot; {formatDate(r.createdAt)}
                  </p>
                  <p className="text-sm text-slate-700">{r.comment}</p>
                </div>
                <DeleteReviewButton reviewId={r._id.toString()} />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
