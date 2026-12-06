"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductFormValues } from "@/lib/validations/product";
import type { ActionResult, ProductDTO } from "@/types";

interface ProductFormProps {
  initialData?: ProductDTO;
  submitAction: (values: ProductFormValues) => Promise<ActionResult<ProductDTO>>;
  submitLabel: string;
}

export function ProductForm({
  initialData,
  submitAction,
  submitLabel,
}: ProductFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [imagesText, setImagesText] = useState(
    initialData?.images?.join(", ") || ""
  );
  const [variantsText, setVariantsText] = useState(
    initialData?.variants?.join(", ") || "Standard"
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      price: initialData?.price ?? 0,
      stock: initialData?.stock ?? 0,
      category: initialData?.category ?? "",
      subCategory: initialData?.subCategory ?? "",
      brand: initialData?.brand ?? "",
      images: initialData?.images ?? [],
      variants: initialData?.variants ?? ["Standard"],
      isActive: initialData?.isActive ?? true,
      featured: initialData?.featured ?? false,
    },
  });

  const syncImages = (raw: string) => {
    setImagesText(raw);
    const arr = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("images", arr, { shouldValidate: true });
  };

  const syncVariants = (raw: string) => {
    setVariantsText(raw);
    const arr = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("variants", arr, { shouldValidate: true });
  };

  const onSubmit = async (values: ProductFormValues) => {
    setServerError(null);
    const res = await submitAction(values);
    if (!res.success) {
      setServerError(res.message);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-3xl space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="prod-name"
            className="block text-sm font-medium text-slate-700"
          >
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            aria-describedby={errors.name ? "prod-name-err" : undefined}
            {...register("name")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.name && (
            <p id="prod-name-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-medium text-slate-700"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            aria-describedby={errors.brand ? "prod-brand-err" : undefined}
            {...register("brand")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.brand && (
            <p id="prod-brand-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="prod-description"
          rows={4}
          aria-describedby={
            errors.description ? "prod-description-err" : undefined
          }
          {...register("description")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.description && (
          <p
            id="prod-description-err"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-medium text-slate-700"
          >
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            aria-describedby={errors.price ? "prod-price-err" : undefined}
            {...register("price")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.price && (
            <p id="prod-price-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-sm font-medium text-slate-700"
          >
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            aria-describedby={errors.stock ? "prod-stock-err" : undefined}
            {...register("stock")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.stock && (
            <p id="prod-stock-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="prod-category"
            type="text"
            placeholder="e.g. electronics"
            aria-describedby={errors.category ? "prod-category-err" : undefined}
            {...register("category")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.category && (
            <p
              id="prod-category-err"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subCategory"
            className="block text-sm font-medium text-slate-700"
          >
            Subcategory
          </label>
          <input
            id="prod-subCategory"
            type="text"
            placeholder="e.g. audio"
            aria-describedby={
              errors.subCategory ? "prod-subCategory-err" : undefined
            }
            {...register("subCategory")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.subCategory && (
            <p
              id="prod-subCategory-err"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.subCategory.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-images"
          className="block text-sm font-medium text-slate-700"
        >
          Image URLs (comma-separated)
        </label>
        <input
          id="prod-images"
          type="text"
          value={imagesText}
          onChange={(e) => syncImages(e.target.value)}
          placeholder="https://images.unsplash.com/..."
          aria-describedby={errors.images ? "prod-images-err" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.images && (
          <p id="prod-images-err" role="alert" className="mt-1 text-xs text-red-600">
            {errors.images.message || "Please provide valid image URL(s)"}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="prod-variants"
          className="block text-sm font-medium text-slate-700"
        >
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          value={variantsText}
          onChange={(e) => syncVariants(e.target.value)}
          placeholder="Black, Silver"
          aria-describedby={errors.variants ? "prod-variants-err" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.variants && (
          <p
            id="prod-variants-err"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {errors.variants.message || "At least one variant is required"}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-6 pt-2">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            {...register("isActive")}
            className="h-4 w-4 rounded border-slate-300"
          />
          Active (visible in storefront)
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            {...register("featured")}
            className="h-4 w-4 rounded border-slate-300"
          />
          Featured on Home Page
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
