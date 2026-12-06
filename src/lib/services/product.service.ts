import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import type { ProductDTO } from "@/types";
import type { ProductFormValues } from "@/lib/validations/product";

export interface ProductQueryParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  featured?: boolean;
}

export function serializeProduct(doc: IProduct | Record<string, unknown>): ProductDTO {
  const obj = doc as unknown as Record<string, unknown>;
  return {
    _id: String(obj._id),
    name: String(obj.name ?? ""),
    description: String(obj.description ?? ""),
    price: Number(obj.price ?? 0),
    stock: Number(obj.stock ?? 0),
    category: String(obj.category ?? ""),
    subCategory: String(obj.subCategory ?? ""),
    brand: String(obj.brand ?? ""),
    images: Array.isArray(obj.images) ? obj.images.map(String) : [],
    variants: Array.isArray(obj.variants) ? obj.variants.map(String) : ["Standard"],
    rating: Number(obj.rating ?? 0),
    numReviews: Number(obj.numReviews ?? 0),
    isActive: Boolean(obj.isActive ?? true),
    featured: Boolean(obj.featured ?? false),
    createdAt: obj.createdAt ? new Date(obj.createdAt as string).toISOString() : undefined,
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt as string).toISOString() : undefined,
  };
}

export async function getProducts(params: ProductQueryParams = {}) {
  await connectToDatabase();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    includeInactive = false,
    featured,
  } = params;

  const filter: Record<string, unknown> = {};
  if (!includeInactive) {
    filter.isActive = true;
  }
  if (typeof featured === "boolean") {
    filter.featured = featured;
  }
  if (category) {
    filter.category = category.toLowerCase();
  }
  if (subCategory) {
    filter.subCategory = subCategory.toLowerCase();
  }
  if (brand) {
    filter.brand = { $regex: new RegExp(`^${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }
  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ name: regex }, { description: regex }, { brand: regex }];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === "price_asc") sortObj = { price: 1 };
  else if (sort === "price_desc") sortObj = { price: -1 };
  else if (sort === "rating") sortObj = { rating: -1, numReviews: -1 };

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as Record<string, unknown>)),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const query: Record<string, unknown> = { _id: id };
  if (!includeInactive) query.isActive = true;
  const doc = await Product.findOne(query).lean();
  if (!doc) return null;
  return serializeProduct(doc as Record<string, unknown>);
}

export async function getProductsByIds(ids: string[]): Promise<ProductDTO[]> {
  const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
  if (validIds.length === 0) return [];
  await connectToDatabase();
  const docs = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();
  return docs.map((d) => serializeProduct(d as Record<string, unknown>));
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  await connectToDatabase();
  const filter: Record<string, unknown> = {
    isActive: true,
    category: category.toLowerCase(),
  };
  if (mongoose.Types.ObjectId.isValid(productId)) {
    filter._id = { $ne: productId };
  }
  const docs = await Product.find(filter).sort({ rating: -1 }).limit(limit).lean();
  return docs.map((d) => serializeProduct(d as Record<string, unknown>));
}

export async function getFilterOptions() {
  await connectToDatabase();
  const products = await Product.find(
    { isActive: true },
    { category: 1, subCategory: 1, brand: 1 }
  ).lean();

  const categoryMap = new Map<string, Set<string>>();
  const brandSet = new Set<string>();

  for (const p of products) {
    if (!categoryMap.has(p.category)) {
      categoryMap.set(p.category, new Set());
    }
    categoryMap.get(p.category)!.add(p.subCategory);
    if (p.brand) brandSet.add(p.brand);
  }

  const categories = Array.from(categoryMap.entries())
    .map(([name, subs]) => ({
      name,
      subCategories: Array.from(subs).sort(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const brands = Array.from(brandSet).sort();

  return { categories, brands };
}

export async function createProduct(data: ProductFormValues): Promise<ProductDTO> {
  await connectToDatabase();
  const created = await Product.create(data);
  return serializeProduct(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(
  id: string,
  data: Partial<ProductFormValues>
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const updated = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();
  if (!updated) return null;
  return serializeProduct(updated as Record<string, unknown>);
}

export async function deleteProduct(
  id: string
): Promise<{ deleted: boolean; softDeleted: boolean } | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) return null;

  const hasOrders = await Order.exists({ "items.product": id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { deleted: true, softDeleted: true };
  }

  await Product.findByIdAndDelete(id);
  return { deleted: true, softDeleted: false };
}
