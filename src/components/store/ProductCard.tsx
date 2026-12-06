import Link from "next/link";
import { Star } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { WishlistToggleButton } from "@/components/store/WishlistToggleButton";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const image = product.images[0] || "/images/placeholder.svg";
  const inStock = product.stock > 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md">
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-square overflow-hidden bg-gray-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {!inStock && (
          <span className="absolute left-3 top-3 rounded-full bg-gray-900/85 px-2.5 py-1 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {product.brand}
            </p>
            <Link
              href={`/products/${product._id}`}
              className="mt-0.5 block truncate text-sm font-semibold text-gray-900 hover:underline"
            >
              {product.name}
            </Link>
          </div>
          <WishlistToggleButton productId={product._id} />
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-gray-900">
            {product.rating.toFixed(1)}
          </span>
          <span>({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-base font-bold text-gray-900">
            {formatPrice(product.price)}
          </span>
          <Link
            href={`/products/${product._id}`}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View Details &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
