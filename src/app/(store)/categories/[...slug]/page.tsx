import Link from "next/link";
import { getProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = decodeURIComponent(slug[0] ?? "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  let products: Awaited<ReturnType<typeof getProducts>>["products"] = [];
  try {
    const res = await getProducts({
      category,
      subCategory,
      limit: 24,
    });
    products = res.products;
  } catch {
    // Fallback
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500 capitalize">
            <Link href="/categories" className="hover:underline">
              Categories
            </Link>
            <span>/</span>
            <Link
              href={`/categories/${encodeURIComponent(category)}`}
              className="hover:underline"
            >
              {category}
            </Link>
            {subCategory && (
              <>
                <span>/</span>
                <span className="text-gray-900 font-medium">{subCategory}</span>
              </>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-bold capitalize text-gray-900">
            {subCategory ? `${category} — ${subCategory}` : category}
          </h1>
        </div>

        <Link
          href={`/products?category=${encodeURIComponent(category)}${
            subCategory ? `&subCategory=${encodeURIComponent(subCategory)}` : ""
          }`}
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          Filter &amp; Sort in Catalog &rarr;
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-base font-medium text-gray-900">
            No products found in this category
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
