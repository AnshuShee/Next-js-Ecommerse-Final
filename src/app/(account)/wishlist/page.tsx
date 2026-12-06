"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { getWishlistProductsAction } from "@/actions/wishlist.actions";
import { formatPrice } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export default function WishlistPage() {
  const { productIds, hasHydrated, remove } = useWishlistStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;
    let active = true;
    setLoading(true);
    getWishlistProductsAction(productIds)
      .then((res) => {
        if (active) setProducts(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productIds, hasHydrated]);

  if (!hasHydrated || loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
        <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">
        My Wishlist ({products.length})
      </h1>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-gray-400" />
          <h2 className="mt-3 text-base font-semibold text-gray-900">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Save products you love to find them easily later.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <Link
                href={`/products/${product._id}`}
                className="aspect-square bg-gray-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.images[0] || "/images/placeholder.svg"}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link
                  href={`/products/${product._id}`}
                  className="truncate text-sm font-semibold text-gray-900 hover:underline"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-gray-900">
                  {formatPrice(product.price)}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <Link
                    href={`/products/${product._id}`}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    View Product
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
