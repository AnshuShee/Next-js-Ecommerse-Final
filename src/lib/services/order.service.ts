import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { calculateShippingFee } from "@/lib/utils";
import {
  canTransition,
  REQUIRES_REASON_STATUSES,
  RESTORE_STOCK_STATUSES,
} from "@/lib/order-status";
import type { OrderDTO, OrderStatus, ShippingAddressDTO, UserRole } from "@/types";

export function serializeOrder(doc: IOrder | Record<string, unknown>): OrderDTO {
  const obj = doc as unknown as Record<string, unknown>;
  const rawUser = obj.user as Record<string, unknown> | string;

  const serializedUser =
    rawUser && typeof rawUser === "object" && "_id" in rawUser
      ? {
          _id: String(rawUser._id),
          name: String(rawUser.name ?? ""),
          email: String(rawUser.email ?? ""),
        }
      : String(rawUser ?? "");

  return {
    _id: String(obj._id),
    orderNumber: String(obj.orderNumber ?? ""),
    user: serializedUser,
    items: Array.isArray(obj.items)
      ? obj.items.map((item: Record<string, unknown>) => ({
          product: String(item.product),
          name: String(item.name),
          image: String(item.image),
          price: Number(item.price),
          variant: String(item.variant),
          quantity: Number(item.quantity),
        }))
      : [],
    shippingAddress: obj.shippingAddress as ShippingAddressDTO,
    subtotal: Number(obj.subtotal ?? 0),
    shippingFee: Number(obj.shippingFee ?? 0),
    total: Number(obj.total ?? 0),
    paymentMethod: "COD",
    status: obj.status as OrderStatus,
    statusHistory: Array.isArray(obj.statusHistory)
      ? obj.statusHistory.map((h: Record<string, unknown>) => ({
          status: h.status as OrderStatus,
          changedBy: String(h.changedBy),
          role: h.role as UserRole,
          note: h.note ? String(h.note) : undefined,
          changedAt: new Date(h.changedAt as string).toISOString(),
        }))
      : [],
    deliveredAt: obj.deliveredAt
      ? new Date(obj.deliveredAt as string).toISOString()
      : undefined,
    createdAt: new Date(obj.createdAt as string).toISOString(),
    updatedAt: new Date(obj.updatedAt as string).toISOString(),
  };
}

export async function placeOrder(
  userId: string,
  shippingAddress: ShippingAddressDTO
): Promise<{ ok: true; order: OrderDTO } | { ok: false; status: number; message: string }> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return { ok: false, status: 400, message: "Your cart is empty" };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  // Validate all items before decrementing stock
  for (const item of cart.items) {
    const product = productMap.get(item.product.toString());
    if (!product) {
      return {
        ok: false,
        status: 409,
        message: "One or more products in your cart are no longer available",
      };
    }
    if (product.stock < item.quantity) {
      return {
        ok: false,
        status: 409,
        message: `Insufficient stock for "${product.name}". Available: ${product.stock}`,
      };
    }
  }

  // Atomically decrement stock with rollback on failure
  const decremented: { productId: string; quantity: number }[] = [];
  for (const item of cart.items) {
    const updated = await Product.findOneAndUpdate(
      {
        _id: item.product,
        isActive: true,
        stock: { $gte: item.quantity },
      },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, {
          $inc: { stock: prev.quantity },
        });
      }
      const pName = productMap.get(item.product.toString())?.name ?? "product";
      return {
        ok: false,
        status: 409,
        message: `Insufficient stock for "${pName}". Please review your cart.`,
      };
    }
    decremented.push({
      productId: item.product.toString(),
      quantity: item.quantity,
    });
  }

  const orderItems = cart.items.map((item) => {
    const product = productMap.get(item.product.toString())!;
    return {
      product: item.product,
      name: product.name,
      image: product.images?.[0] || "/images/placeholder.svg",
      price: product.price,
      variant: item.variant,
      quantity: item.quantity,
    };
  });

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${randomCode}`;

  const created = await Order.create({
    orderNumber,
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { items: [] });

  return {
    ok: true,
    order: serializeOrder(created.toObject() as unknown as Record<string, unknown>),
  };
}

export async function getUserOrders(
  userId: string,
  filterGroup?: string
): Promise<OrderDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const query: Record<string, unknown> = { user: userId };
  if (filterGroup === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterGroup === "delivered") {
    query.status = "DELIVERED";
  } else if (filterGroup === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterGroup === "returns") {
    query.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const docs = await Order.find(query).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d as Record<string, unknown>));
}

export async function getOrderById(
  orderId: string,
  requesterId: string,
  requesterRole: UserRole
): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const query = Order.findById(orderId);
  if (requesterRole === "ADMIN") {
    query.populate("user", "name email");
  }

  const doc = await query.lean();
  if (!doc) return null;

  const ownerId =
    typeof doc.user === "object" && doc.user !== null && "_id" in doc.user
      ? String((doc.user as { _id: unknown })._id)
      : String(doc.user);

  if (requesterRole !== "ADMIN" && ownerId !== requesterId) {
    return null;
  }

  return serializeOrder(doc as Record<string, unknown>);
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const { status, search, page = 1, limit = 15 } = params;

  const filter: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    const matchingUsers = await User.find({ email: regex }, { _id: 1 }).lean();
    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [
      { orderNumber: regex },
      { "shippingAddress.fullName": regex },
      { "shippingAddress.phone": regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d as Record<string, unknown>)),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function updateOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<
  { ok: true; order: OrderDTO } | { ok: false; status: number; message: string }
> {
  const { orderId, nextStatus, actorId, actorRole, note } = params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { ok: false, status: 404, message: "Order not found" };
  }

  await connectToDatabase();
  const order = await Order.findById(orderId);
  if (!order) {
    return { ok: false, status: 404, message: "Order not found" };
  }

  if (actorRole !== "ADMIN" && order.user.toString() !== actorId) {
    return { ok: false, status: 403, message: "Forbidden" };
  }

  const check = canTransition(
    order.status,
    nextStatus,
    actorRole,
    order.deliveredAt
  );
  if (!check.allowed) {
    return {
      ok: false,
      status: 409,
      message: check.reason || "Invalid status transition",
    };
  }

  const trimmedNote = note?.trim();
  if (REQUIRES_REASON_STATUSES.includes(nextStatus) && !trimmedNote) {
    return {
      ok: false,
      status: 400,
      message: "Please provide a reason for this action",
    };
  }

  const updateFields: Record<string, unknown> = {
    status: nextStatus,
  };
  if (nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: trimmedNote || undefined,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    return {
      ok: false,
      status: 409,
      message: "Order status was modified concurrently. Please refresh and try again.",
    };
  }

  // Stock restoration on CANCELLED, REJECTED, or RETURNED
  if (RESTORE_STOCK_STATUSES.includes(nextStatus)) {
    await Promise.all(
      updated.items.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        })
      )
    );
  }

  // Revenue ledger recording
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "SALE" },
      { $setOnInsert: { order: updated._id, type: "SALE", amount: updated.total } },
      { upsert: true }
    );
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -updated.total,
        },
      },
      { upsert: true }
    );
  }

  return {
    ok: true,
    order: serializeOrder(updated.toObject() as unknown as Record<string, unknown>),
  };
}
