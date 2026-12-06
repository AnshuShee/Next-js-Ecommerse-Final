import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/order-status";
import type { OrderStatus } from "@/types";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        STATUS_BADGE_CLASSES[status] ?? "bg-gray-100 text-gray-800 border-gray-200"
      }`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
