"use server";

import { getProductsByIds } from "@/lib/services/product.service";
import type { ProductDTO } from "@/types";

export async function getWishlistProductsAction(
  ids: string[]
): Promise<ProductDTO[]> {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  return getProductsByIds(ids);
}
