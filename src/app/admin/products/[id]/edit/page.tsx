import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProductAction } from "@/actions/product.actions";
import { getProductById } from "@/lib/services/product.service";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id, true);

  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, product._id);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-indigo-600 hover:underline"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Edit Product: {product.name}
        </h1>
      </div>

      <ProductForm
        initialData={product}
        submitAction={boundUpdateAction}
        submitLabel="Update Product"
      />
    </div>
  );
}
