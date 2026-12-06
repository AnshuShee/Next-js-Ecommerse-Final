"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/order.actions";
import { getAllowedNextStatuses, type TransitionRule } from "@/lib/order-status";
import type { OrderStatus, UserRole } from "@/types";

interface OrderActionButtonsProps {
  orderId: string;
  currentStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string;
}

export function OrderActionButtons({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: OrderActionButtonsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeRule, setActiveRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const allowedRules = getAllowedNextStatuses(currentStatus, role, deliveredAt);

  if (allowedRules.length === 0) {
    return null;
  }

  const executeTransition = (rule: TransitionRule, noteText?: string) => {
    setError(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, rule.to, noteText);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setActiveRule(null);
      setReason("");
      router.refresh();
    });
  };

  const handleClickRule = (rule: TransitionRule) => {
    setError(null);
    if (rule.requiresReason) {
      setActiveRule(rule);
      setReason("");
    } else {
      executeTransition(rule);
    }
  };

  const handleConfirmWithReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRule) return;
    if (!reason.trim()) {
      setError("Please enter a reason before confirming.");
      return;
    }
    executeTransition(activeRule, reason.trim());
  };

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {allowedRules.map((rule) => {
          const btnClass =
            rule.variant === "danger"
              ? "bg-red-600 text-white hover:bg-red-700"
              : rule.variant === "secondary"
              ? "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
              : "bg-gray-900 text-white hover:bg-gray-800";

          return (
            <button
              key={rule.to}
              type="button"
              disabled={isPending}
              onClick={() => handleClickRule(rule)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${btnClass}`}
            >
              {rule.label}
            </button>
          );
        })}
      </div>

      {activeRule && (
        <form
          onSubmit={handleConfirmWithReason}
          className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3"
        >
          <p className="text-sm font-semibold text-gray-900">
            Confirm: {activeRule.label}
          </p>
          <div>
            <label
              htmlFor="status-reason"
              className="block text-xs font-medium text-gray-700"
            >
              Reason (required)
            </label>
            <textarea
              id="status-reason"
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter a short reason..."
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-gray-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {isPending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setActiveRule(null);
                setError(null);
              }}
              className="rounded-lg border border-gray-300 bg-white px-4 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
