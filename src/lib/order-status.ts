import type { OrderStatus, UserRole } from "@/types";

export const RETURN_WINDOW_DAYS = 7;

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: UserRole[];
  label: string;
  requiresReason?: boolean;
  variant?: "primary" | "danger" | "secondary";
}

export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      label: "Confirm Order",
      variant: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
      variant: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
      variant: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      label: "Mark Shipped",
      variant: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
      variant: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
      variant: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      label: "Mark Delivered",
      variant: "primary",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      label: "Request Return",
      requiresReason: true,
      variant: "secondary",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      label: "Approve Return",
      requiresReason: true,
      variant: "primary",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Return",
      requiresReason: true,
      variant: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const RESTORE_STOCK_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export const REQUIRES_REASON_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export function isWithinReturnWindow(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  const cutoff = new Date(deliveredDate);
  cutoff.setDate(cutoff.getDate() + RETURN_WINDOW_DAYS);
  return new Date() <= cutoff;
}

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): { allowed: boolean; reason?: string } {
  const rules = ORDER_TRANSITIONS[from] ?? [];
  const rule = rules.find((r) => r.to === to);

  if (!rule) {
    return {
      allowed: false,
      reason: `Transition from ${from} to ${to} is not allowed`,
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      allowed: false,
      reason: `Role ${role} is not allowed to change status from ${from} to ${to}`,
    };
  }

  if (to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      allowed: false,
      reason: `Return window of ${RETURN_WINDOW_DAYS} days has expired`,
    };
  }

  return { allowed: true };
}

export function getAllowedNextStatuses(
  from: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[from] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
      return false;
    }
    return true;
  });
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-gray-100 text-gray-800 border-gray-200",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  RETURN_REQUESTED: "bg-orange-100 text-orange-800 border-orange-200",
  RETURNED: "bg-purple-100 text-purple-800 border-purple-200",
  RETURN_REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
};
