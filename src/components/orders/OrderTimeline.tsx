import { STATUS_LABELS } from "@/lib/order-status";
import { formatDateTime } from "@/lib/utils";
import type { StatusHistoryDTO } from "@/types";

export function OrderTimeline({ history }: { history: StatusHistoryDTO[] }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
        Status Timeline
      </h3>
      <ol className="relative border-l border-gray-200 ml-3 space-y-5">
        {history.map((entry, idx) => (
          <li key={idx} className="ml-5">
            <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-gray-900" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-gray-900">
                {STATUS_LABELS[entry.status] ?? entry.status}
              </p>
              <time className="text-xs text-gray-500">
                {formatDateTime(entry.changedAt)}
              </time>
            </div>
            <p className="text-xs text-gray-500">Updated by {entry.role}</p>
            {entry.note && (
              <p className="mt-1 rounded-md bg-gray-50 px-2.5 py-1.5 text-xs text-gray-700">
                Note: {entry.note}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
