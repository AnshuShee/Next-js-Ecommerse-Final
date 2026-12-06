import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  variant: z.string().trim().min(1).default("Standard"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});

export const cartSyncSchema = z.object({
  items: z.array(cartItemInputSchema),
  mode: z.enum(["merge", "replace"]).default("merge"),
});

export type CartSyncInput = z.infer<typeof cartSyncSchema>;
