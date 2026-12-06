import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderActionButtons } from "@/components/orders/OrderActionButtons";

export const dynamic = "force-dynamic";

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;

  const order = await getOrderById(id, user.id, user.role);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-gray-500">
            Placed on {formatDateTime(order.createdAt)} &middot; Cash on Delivery
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* User actions (Cancel / Request Return) */}
      <OrderActionButtons
        orderId={order._id}
        currentStatus={order.status}
        role="USER"
        deliveredAt={order.deliveredAt}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Items */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-base font-semibold text-gray-900">Items</h2>
            <ul className="mt-4 divide-y divide-gray-100">
              {order.items.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-lg border border-gray-100 object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.product}`}
                        className="block truncate text-sm font-semibold text-gray-900 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-gray-500">
                        {item.variant} &middot; Qty: {item.quantity} &times;{" "}
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Shipping & Totals */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-gray-900">
                Shipping Address
              </h3>
              <div className="mt-2 space-y-1 text-xs text-gray-600">
                <p className="font-medium text-gray-900">
                  {order.shippingAddress.fullName}
                </p>
                <p>{order.shippingAddress.addressLine}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.pincode}
                </p>
                <p>Phone: {order.shippingAddress.phone}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-gray-900">
                Payment Summary
              </h3>
              <div className="mt-2 space-y-1.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>
                    {order.shippingFee === 0
                      ? "Free"
                      : formatPrice(order.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gray-100 pt-2 text-sm font-bold text-gray-900">
                  <span>Total (COD)</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-5">
          <OrderTimeline history={order.statusHistory} />
        </div>
      </div>
    </div>
  );
}
