import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { getDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

export async function getAdminDashboardStats() {
  await connectToDatabase();
  const ranges = getDateRanges();

  const [
    statusCountsRaw,
    revenueAgg,
    recentOrdersRaw,
    lowStockRaw,
    totalProducts,
    totalCustomers,
  ] = await Promise.all([
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    RevenueEntry.aggregate([
      {
        $facet: {
          today: [
            { $match: { createdAt: { $gte: ranges.todayStart, $lte: ranges.now } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          yesterday: [
            {
              $match: {
                createdAt: { $gte: ranges.yesterdayStart, $lt: ranges.todayStart },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisWeek: [
            { $match: { createdAt: { $gte: ranges.thisWeekStart, $lte: ranges.now } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          lastWeek: [
            {
              $match: {
                createdAt: { $gte: ranges.lastWeekStart, $lt: ranges.lastWeekEnd },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          allTime: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
        },
      },
    ]),
    Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
  ]);

  const statusCounts: Record<string, number> = {};
  let totalOrders = 0;
  for (const row of statusCountsRaw) {
    statusCounts[row._id] = row.count;
    totalOrders += row.count;
  }

  const facet = revenueAgg[0] ?? {};
  const extractSum = (arr?: { total: number }[]) =>
    arr && arr.length > 0 ? arr[0].total : 0;

  return {
    orderStats: {
      total: totalOrders,
      pending: statusCounts.PENDING ?? 0,
      inProgress: (statusCounts.CONFIRMED ?? 0) + (statusCounts.SHIPPED ?? 0),
      delivered: statusCounts.DELIVERED ?? 0,
      cancelledOrRejected:
        (statusCounts.CANCELLED ?? 0) + (statusCounts.REJECTED ?? 0),
      returnRequested: statusCounts.RETURN_REQUESTED ?? 0,
    },
    revenue: {
      today: extractSum(facet.today),
      yesterday: extractSum(facet.yesterday),
      thisWeek: extractSum(facet.thisWeek),
      lastWeek: extractSum(facet.lastWeek),
      allTime: extractSum(facet.allTime),
    },
    recentOrders: recentOrdersRaw.map((o) =>
      serializeOrder(o as Record<string, unknown>)
    ),
    lowStockProducts: lowStockRaw.map((p) =>
      serializeProduct(p as Record<string, unknown>)
    ),
    totalProducts,
    totalCustomers,
  };
}
