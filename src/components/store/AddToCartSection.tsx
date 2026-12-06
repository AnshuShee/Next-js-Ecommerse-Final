"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import { WishlistToggleButton } from "@/components/store/WishlistToggleButton";
import type { ProductDTO } from "@/types";

export function AddToCartSection({ product }: { product: ProductDTO }) {
  const variants = product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const { addItem } = useCartActions();
  const outOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    if (outOfStock) return;
    await addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/placeholder.svg",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div>
        <span className="block text-sm font-medium text-gray-700">
          Select Variant
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                selectedVariant === variant
                  ? "border-gray-900 bg-gray-900 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
              }`}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium text-gray-700">
          Quantity
        </span>
        <div className="mt-2 inline-flex items-center rounded-lg border border-gray-200 bg-white">
          <button
            type="button"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="p-2.5 text-gray-600 hover:text-gray-900 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-semibold text-gray-900">
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            disabled={outOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            aria-label="Increase quantity"
            className="p-2.5 text-gray-600 hover:text-gray-900 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </button>

        <WishlistToggleButton productId={product._id} showLabel />
      </div>
    </div>
  );
}
