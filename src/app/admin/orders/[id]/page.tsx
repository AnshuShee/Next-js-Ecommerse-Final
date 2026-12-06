import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderActionButtons } from "@/components/orders/OrderActionButtons";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  const order = await getOrderById(id, admin.id, "ADMIN");
  if (!order) {
    notFound();
  }

  const customer =
    typeof order.user === "object"
      ? order.user
      : { name: order.shippingAddress.fullName, email: "" };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            &larr; Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)} &middot; Customer:{" "}
            {customer.name} {customer.email ? `(${customer.email})` : ""}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Admin Action Buttons (only allowed next transitions) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Order Actions
        </h2>
        <OrderActionButtons
          orderId={order._id}
          currentStatus={order.status}
          role="ADMIN"
          deliveredAt={order.deliveredAt}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Items</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.variant} &middot; Qty: {item.quantity} &times;{" "}
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{formatPrice(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900">
                <span>Total (COD)</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-bold text-slate-900">
              Shipping Address
            </h2>
            <div className="mt-2 space-y-1 text-sm text-slate-600">
              <p className="font-medium text-slate-900">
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
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <OrderTimeline history={order.statusHistory} />
        </div>
      </div>
    </div>
  );
}
