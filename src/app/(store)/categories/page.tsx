import Link from "next/link";
import { getFilterOptions } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  let categories: Awaited<ReturnType<typeof getFilterOptions>>["categories"] = [];

  try {
    const res = await getFilterOptions();
    categories = res.categories;
  } catch {
    // Fallback
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">All Categories</h1>
        <p className="text-sm text-gray-600">
          Browse products by category and subcategory.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          No categories found. Seed the database to get started.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="rounded-xl border border-gray-200 bg-white p-6"
            >
              <Link
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="text-lg font-bold capitalize text-gray-900 hover:text-indigo-600"
              >
                {cat.name}
              </Link>
              <ul className="mt-4 flex flex-wrap gap-2">
                {cat.subCategories.map((sub) => (
                  <li key={sub}>
                    <Link
                      href={`/categories/${encodeURIComponent(
                        cat.name
                      )}/${encodeURIComponent(sub)}`}
                      className="inline-block rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium capitalize text-gray-700 hover:bg-gray-200"
                    >
                      {sub}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
