"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

interface FilterOptions {
  categories: { name: string; subCategories: string[] }[];
  brands: string[];
}

export function ProductFiltersSidebar({ options }: { options: FilterOptions }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") ?? "";
  const currentSubCategory = searchParams.get("subCategory") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") params.delete(k);
      else params.set(k, v);
    }
    router.push(`/products?${params.toString()}`);
  };

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
          Filters
        </h2>
        <button
          type="button"
          onClick={() => {
            setMinPrice("");
            setMaxPrice("");
            router.push("/products");
          }}
          className="text-xs font-medium text-indigo-600 hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* Categories & Subcategories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Categories
        </h3>
        <ul className="mt-2 space-y-1">
          <li>
            <button
              type="button"
              onClick={() =>
                updateParams({ category: null, subCategory: null })
              }
              className={`w-full rounded-md px-2.5 py-1.5 text-left text-sm capitalize ${
                !currentCategory
                  ? "bg-gray-900 font-medium text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              All Categories
            </button>
          </li>
          {options.categories.map((cat) => {
            const isCatSelected = currentCategory === cat.name;
            return (
              <li key={cat.name}>
                <button
                  type="button"
                  onClick={() =>
                    updateParams({ category: cat.name, subCategory: null })
                  }
                  className={`w-full rounded-md px-2.5 py-1.5 text-left text-sm capitalize ${
                    isCatSelected && !currentSubCategory
                      ? "bg-gray-900 font-medium text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {cat.name}
                </button>
                {cat.subCategories.length > 0 && (
                  <ul className="ml-3 mt-1 space-y-0.5 border-l border-gray-200 pl-2">
                    {cat.subCategories.map((sub) => {
                      const isSubSelected =
                        isCatSelected && currentSubCategory === sub;
                      return (
                        <li key={sub}>
                          <button
                            type="button"
                            onClick={() =>
                              updateParams({
                                category: cat.name,
                                subCategory: sub,
                              })
                            }
                            className={`w-full rounded-md px-2 py-1 text-left text-xs capitalize ${
                              isSubSelected
                                ? "bg-indigo-50 font-semibold text-indigo-700"
                                : "text-gray-600 hover:bg-gray-100"
                            }`}
                          >
                            {sub}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Brand
        </h3>
        <select
          aria-label="Filter by brand"
          value={currentBrand}
          onChange={(e) => updateParams({ brand: e.target.value || null })}
          className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800"
        >
          <option value="">All Brands</option>
          {options.brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <form onSubmit={applyPrice}>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Price Range
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min $"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            aria-label="Minimum price"
            className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Max $"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Maximum price"
            className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-100"
        >
          Apply Price
        </button>
      </form>
    </div>
  );
}
