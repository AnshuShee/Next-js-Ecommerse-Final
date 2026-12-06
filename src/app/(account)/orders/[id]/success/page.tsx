import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/utils";
import { ClearCartOnSuccess } from "@/components/orders/ClearCartOnSuccess";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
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
    <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 space-y-6">
      <ClearCartOnSuccess />

      <div className="text-center space-y-2">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h1 className="text-2xl font-bold text-gray-900">
          Order Placed Successfully!
        </h1>
        <p className="text-sm text-gray-600">
          Order Number:{" "}
          <span className="font-semibold text-gray-900">{order.orderNumber}</span>
        </p>
        <div className="pt-1">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-2 text-sm">
        <p className="font-semibold text-gray-900">Shipping To</p>
        <p className="text-gray-600">
          {order.shippingAddress.fullName} &middot; {order.shippingAddress.phone}
        </p>
        <p className="text-gray-600">
          {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
          {order.shippingAddress.state} {order.shippingAddress.pincode}
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-gray-900">Order Items</h2>
        <ul className="divide-y divide-gray-100 text-sm">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex justify-between py-2">
              <span className="text-gray-700">
                {item.name} ({item.variant}) &times; {item.quantity}
              </span>
              <span className="font-semibold text-gray-900">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
          <span>Total (Cash on Delivery)</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
