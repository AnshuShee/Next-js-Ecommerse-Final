"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

interface WishlistToggleButtonProps {
  productId: string;
  showLabel?: boolean;
}

export function WishlistToggleButton({
  productId,
  showLabel = false,
}: WishlistToggleButtonProps) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const toggle = useWishlistStore((s) => s.toggle);

  const wishlisted = hasHydrated && productIds.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={wishlisted}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
        wishlisted
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <Heart
        className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`}
      />
      {showLabel && (
        <span>{wishlisted ? "Wishlisted" : "Add to Wishlist"}</span>
      )}
    </button>
  );
}
