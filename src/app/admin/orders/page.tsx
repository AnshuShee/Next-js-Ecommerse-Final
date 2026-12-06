import Link from "next/link";
import { getAdminOrders } from "@/lib/services/order.service";
import { formatDate, formatPrice } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || "PENDING";
  const page = Number(sp.page) || 1;

  const data = await getAdminOrders({
    status: activeStatus,
    search: sp.search,
    page,
    limit: 15,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Orders Management</h1>
        <form action="/admin/orders" method="GET" className="flex gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <input
            type="search"
            name="search"
            defaultValue={sp.search ?? ""}
            placeholder="Search order # or name..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const isActive = activeStatus === tab.key;
          return (
            <Link
              key={tab.key}
              href={`/admin/orders?status=${tab.key}${
                sp.search ? `&search=${encodeURIComponent(sp.search)}` : ""
              }`}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {data.orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No orders found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.orders.map((order) => {
                  const customer =
                    typeof order.user === "object"
                      ? order.user
                      : { name: order.shippingAddress.fullName, email: "" };
                  return (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {customer.name}
                        </p>
                        {customer.email && (
                          <p className="text-xs text-slate-500">
                            {customer.email}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          Manage &rarr;
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {data.page > 1 && (
            <Link
              href={`/admin/orders?status=${activeStatus}&page=${data.page - 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
            >
              Previous
            </Link>
          )}
          <span className="text-xs text-slate-600">
            Page {data.page} of {data.totalPages}
          </span>
          {data.page < data.totalPages && (
            <Link
              href={`/admin/orders?status=${activeStatus}&page=${data.page + 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
