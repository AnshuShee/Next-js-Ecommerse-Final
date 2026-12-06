import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Star } from "lucide-react";
import { getProductById, getProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/utils";
import { AddToCartSection } from "@/components/store/AddToCartSection";
import { BackButton } from "@/components/store/BackButton";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { RelatedProductsSection } from "@/components/store/RelatedProductsSection";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await getProducts({ limit: 20 });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const mainImage = product.images[0] || "/images/placeholder.svg";

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <BackButton label="Back to products" />
        <div className="flex items-center gap-2 text-xs text-gray-500 capitalize">
          <Link
            href={`/categories/${encodeURIComponent(product.category)}`}
            className="hover:underline"
          >
            {product.category}
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${encodeURIComponent(
              product.category
            )}/${encodeURIComponent(product.subCategory)}`}
            className="hover:underline"
          >
            {product.subCategory}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Product Images */}
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mainImage}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(0, 4).map((img, i) => (
                <div
                  key={i}
                  className="aspect-square overflow-hidden rounded-lg border border-gray-200 bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              {product.brand}
            </p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-gray-900">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-gray-500">
                ({product.numReviews} reviews)
              </span>
              <span className="text-gray-300">|</span>
              <span
                className={`text-sm font-medium ${
                  product.stock > 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          <p className="text-3xl font-bold text-gray-900">
            {formatPrice(product.price)}
          </p>

          <p className="text-sm leading-relaxed text-gray-600">
            {product.description}
          </p>

          <AddToCartSection product={product} />
        </div>
      </div>

      {/* Suspense boundaries for Reviews and Related Products */}
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-xl bg-gray-100" />
        }
      >
        <ProductReviewsSection
          productId={product._id}
          rating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-xl bg-gray-100" />
        }
      >
        <RelatedProductsSection
          productId={product._id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
