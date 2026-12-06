"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  ChevronDown,
  Heart,
  LogOut,
  Package,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { UserRole } from "@/types";

interface UserMenuProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
  } | null;
}

export function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const clearCart = useCartStore((s) => s.clearCart);

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-gray-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Register
        </Link>
      </div>
    );
  }

  const handleLogout = async () => {
    setOpen(false);
    clearCart();
    await signOut({ callbackUrl: "/" });
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
        aria-expanded={open}
      >
        <UserIcon className="h-4 w-4 text-gray-500" />
        <span className="max-w-28 truncate">{user.name}</span>
        <ChevronDown className="h-4 w-4 text-gray-400" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg">
            <div className="border-b border-gray-100 px-4 py-2">
              <p className="truncate text-sm font-semibold text-gray-900">
                {user.name}
              </p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            </div>

            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Panel
              </Link>
            )}

            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <Package className="h-4 w-4" />
              My Orders
            </Link>

            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <Heart className="h-4 w-4" />
              Wishlist
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </>
      )}
    </div>
  );
}
