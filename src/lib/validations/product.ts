import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000),
  price: z.coerce
    .number({ invalid_type_error: "Price must be a valid number" })
    .positive("Price must be greater than 0"),
  stock: z.coerce
    .number({ invalid_type_error: "Stock must be a valid number" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").toLowerCase(),
  subCategory: z.string().trim().min(2, "Subcategory is required").toLowerCase(),
  brand: z.string().trim().min(1, "Brand is required"),
  images: z
    .array(z.string().trim().url("Each image must be a valid URL"))
    .min(1, "At least one product image URL is required"),
  variants: z
    .array(z.string().trim().min(1, "Variant cannot be empty"))
    .min(1, "At least one variant is required"),
  isActive: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export const productPatchSchema = productSchema.partial();

export type ProductFormValues = z.infer<typeof productSchema>;
