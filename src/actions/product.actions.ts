"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema, type ProductFormValues } from "@/lib/validations/product";
import type { ActionResult, ProductDTO } from "@/types";

function revalidateProductPaths(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
}

export async function createProductAction(
  values: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required" };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Admin access required" };
  }

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix validation errors",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(parsed.data);
    revalidateProductPaths(product._id);
    return {
      success: true,
      message: "Product created successfully",
      data: product,
    };
  } catch {
    return { success: false, message: "Failed to create product" };
  }
}

export async function updateProductAction(
  productId: string,
  values: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required" };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Admin access required" };
  }

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix validation errors",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateProduct(productId, parsed.data);
    if (!updated) {
      return { success: false, message: "Product not found" };
    }
    revalidateProductPaths(productId);
    return {
      success: true,
      message: "Product updated successfully",
      data: updated,
    };
  } catch {
    return { success: false, message: "Failed to update product" };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required" };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Admin access required" };
  }

  try {
    const res = await deleteProduct(productId);
    if (!res) {
      return { success: false, message: "Product not found" };
    }
    revalidateProductPaths(productId);
    return {
      success: true,
      message: res.softDeleted
        ? "Product archived (preserved in existing order history)"
        : "Product deleted permanently",
    };
  } catch {
    return { success: false, message: "Failed to delete product" };
  }
}
