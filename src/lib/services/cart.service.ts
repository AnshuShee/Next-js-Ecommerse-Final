import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";

interface RawCartItem {
  productId: string;
  variant: string;
  quantity: number;
}

async function hydrateAndValidateItems(
  rawItems: RawCartItem[]
): Promise<{ validItems: CartItemDTO[]; dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[] }> {
  const validObjectIds = rawItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validObjectIds.length === 0) {
    return { validItems: [], dbItems: [] };
  }

  const products = await Product.find({
    _id: { $in: validObjectIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const mergedMap = new Map<string, CartItemDTO>();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product || product.stock <= 0) continue;

    const variant = item.variant || product.variants?.[0] || "Standard";
    const key = `${item.productId}::${variant}`;
    const existing = mergedMap.get(key);
    const nextQty = existing
      ? Math.min(existing.quantity + item.quantity, product.stock)
      : Math.min(Math.max(1, item.quantity), product.stock);

    mergedMap.set(key, {
      productId: item.productId,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || "/images/placeholder.svg",
      variant,
      quantity: nextQty,
      stock: product.stock,
    });
  }

  const validItems = Array.from(mergedMap.values());
  const dbItems = validItems.map((i) => ({
    product: new mongoose.Types.ObjectId(i.productId),
    variant: i.variant,
    quantity: i.quantity,
  }));

  return { validItems, dbItems };
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || !cart.items.length) return [];

  const rawItems: RawCartItem[] = cart.items.map((i) => ({
    productId: i.product.toString(),
    variant: i.variant,
    quantity: i.quantity,
  }));

  const { validItems, dbItems } = await hydrateAndValidateItems(rawItems);

  // Persist cleaned items if any inactive/out-of-stock products were dropped
  if (dbItems.length !== cart.items.length) {
    await Cart.findOneAndUpdate({ user: userId }, { items: dbItems });
  }

  return validItems;
}

export async function syncUserCart(
  userId: string,
  incomingItems: RawCartItem[],
  mode: "merge" | "replace" = "merge"
): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  let combinedRaw: RawCartItem[] = [];

  if (mode === "merge") {
    const existingCart = await Cart.findOne({ user: userId }).lean();
    if (existingCart?.items?.length) {
      combinedRaw.push(
        ...existingCart.items.map((i) => ({
          productId: i.product.toString(),
          variant: i.variant,
          quantity: i.quantity,
        }))
      );
    }
    combinedRaw.push(...incomingItems);
  } else {
    combinedRaw = incomingItems;
  }

  const { validItems, dbItems } = await hydrateAndValidateItems(combinedRaw);

  await Cart.findOneAndUpdate(
    { user: userId },
    { user: userId, items: dbItems },
    { upsert: true, new: true }
  );

  return validItems;
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return;
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { items: [] });
}
