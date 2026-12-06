import Link from "next/link";
import { Suspense } from "react";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatDate, formatPrice } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

async function DashboardStatsContent() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orderStats.total },
    { label: "Pending", value: stats.orderStats.pending },
    { label: "Confirmed / Shipped", value: stats.orderStats.inProgress },
    { label: "Delivered", value: stats.orderStats.delivered },
    { label: "Cancelled / Rejected", value: stats.orderStats.cancelledOrRejected },
    { label: "Return Requests", value: stats.orderStats.returnRequested },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week's Revenue", value: stats.revenue.thisWeek },
    { label: "Last Week's Revenue", value: stats.revenue.lastWeek },
  ];

  return (
    <div className="space-y-8">
      {/* Revenue Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Revenue Ledger (COD Delivered &minus; Refunds)
          </h2>
          <span className="text-xs font-medium text-slate-600">
            All-Time Net: {formatPrice(stats.revenue.allTime)}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatPrice(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Stats Cards */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Order Statistics
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Store Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Total Active Products
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.totalProducts}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Customers</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.totalCustomers}
          </p>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View All &rarr;
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500">
                    <th className="pb-2">Order</th>
                    <th className="pb-2">Customer</th>
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => {
                    const customerName =
                      typeof order.user === "object"
                        ? order.user.name
                        : order.shippingAddress.fullName;
                    return (
                      <tr key={order._id}>
                        <td className="py-2.5 font-medium">
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="text-indigo-600 hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="py-2.5 text-slate-700">{customerName}</td>
                        <td className="py-2.5 text-xs text-slate-500">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="py-2.5">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="py-2.5 text-right font-semibold text-slate-900">
                          {formatPrice(order.total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Low Stock Products (&le; 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage &rarr;
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              All products have healthy stock levels.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {stats.lowStockProducts.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between py-2.5"
                >
                  <Link
                    href={`/admin/products/${p._id}/edit`}
                    className="truncate pr-3 font-medium text-slate-800 hover:underline"
                  >
                    {p.name}
                  </Link>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      p.stock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        }
      >
        <DashboardStatsContent />
      </Suspense>
    </div>
  );
}
