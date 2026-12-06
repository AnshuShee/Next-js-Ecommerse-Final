import Link from "next/link";
import { Plus } from "lucide-react";
import { getProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/utils";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page) || 1;

  const data = await getProducts({
    search: sp.search,
    category: sp.category,
    page,
    limit: 15,
    includeInactive: true,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Products ({data.total})
        </h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      <form action="/admin/products" method="GET" className="flex flex-wrap gap-2">
        <input
          type="search"
          name="search"
          defaultValue={sp.search ?? ""}
          placeholder="Search products..."
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        />
        <input
          type="text"
          name="category"
          defaultValue={sp.category ?? ""}
          placeholder="Category (e.g. electronics)"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
        >
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.products.map((product) => (
                <tr key={product._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.images[0] || "/images/placeholder.svg"}
                        alt={product.name}
                        className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600">
                    {product.category} / {product.subCategory}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{product.stock}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {product.rating.toFixed(1)} ({product.numReviews})
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                        product.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {product.isActive ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <Link
                      href={`/admin/products/${product._id}/edit`}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Edit
                    </Link>
                    <DeleteProductButton
                      productId={product._id}
                      productName={product.name}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {data.page > 1 && (
            <Link
              href={`/admin/products?page=${data.page - 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
            >
              Previous
            </Link>
          )}
          <span className="text-xs text-slate-600">
            Page {data.page} of {data.totalPages}
          </span>
          {data.page < data.totalPages && (
            <Link
              href={`/admin/products?page=${data.page + 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
