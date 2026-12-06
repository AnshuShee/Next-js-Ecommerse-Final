import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { getFilterOptions, getProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  let featuredProducts: Awaited<ReturnType<typeof getProducts>>["products"] = [];
  let newArrivals: Awaited<ReturnType<typeof getProducts>>["products"] = [];
  let categories: Awaited<ReturnType<typeof getFilterOptions>>["categories"] = [];

  try {
    const [featuredRes, newestRes, filterOpts] = await Promise.all([
      getProducts({ featured: true, limit: 4 }),
      getProducts({ sort: "newest", limit: 8 }),
      getFilterOptions(),
    ]);
    featuredProducts = featuredRes.products;
    newArrivals = newestRes.products;
    categories = filterOpts.categories;
  } catch {
    // Fallback when DB is not yet seeded or offline during static build
  }

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="bg-gray-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <span className="inline-block rounded-full bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Cash on Delivery Available
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Discover Everyday Essentials Built to Last.
            </h1>
            <p className="text-lg text-gray-300">
              Shop curated electronics, apparel, and lifestyle gear with
              transparent pricing, verified buyer reviews, and hassle-free
              7-day returns.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-700 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-5">
            <Truck className="h-6 w-6 shrink-0 text-indigo-600" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Free Shipping Over $100
              </h3>
              <p className="mt-1 text-xs text-gray-600">
                Fast, trackable delivery right to your doorstep.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-5">
            <ShieldCheck className="h-6 w-6 shrink-0 text-indigo-600" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Cash on Delivery
              </h3>
              <p className="mt-1 text-xs text-gray-600">
                Pay securely at your door when your order arrives.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-5">
            <RefreshCw className="h-6 w-6 shrink-0 text-indigo-600" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                7-Day Easy Returns
              </h3>
              <p className="mt-1 text-xs text-gray-600">
                Request a return directly from your order page.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              Shop by Category
            </h2>
            <Link
              href="/categories"
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              View All &rarr;
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="group rounded-xl border border-gray-200 bg-white p-5 transition-all hover:border-gray-900 hover:shadow-sm"
              >
                <p className="text-base font-semibold capitalize text-gray-900 group-hover:text-indigo-600">
                  {cat.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {cat.subCategories.length} subcategories
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              Featured Products
            </h2>
            <Link
              href="/products"
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              Browse All &rarr;
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">New Arrivals</h2>
          <Link
            href="/products?sort=newest"
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            See More &rarr;
          </Link>
        </div>
        {newArrivals.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
            No products available yet. Run the seed script (`npm run seed`) to
            populate the catalog.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
