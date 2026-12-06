"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Package, User } from "lucide-react";

const ACCOUNT_LINKS = [
  { href: "/orders", label: "My Orders", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account", label: "Profile", icon: User },
];

export function AccountSidebarNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Account navigation"
      className="rounded-xl border border-gray-200 bg-white p-3 space-y-1"
    >
      {ACCOUNT_LINKS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/orders"
            ? pathname.startsWith("/orders")
            : pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-gray-900 text-white"
                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
