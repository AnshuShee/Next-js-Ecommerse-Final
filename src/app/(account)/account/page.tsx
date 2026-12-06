import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
      <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Name</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {user.name}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Email</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {user.email}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Role</p>
            <span className="mt-1 inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-800">
              {user.role}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
          <Link
            href="/orders"
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
          >
            View My Orders
          </Link>
          <Link
            href="/wishlist"
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            View Wishlist
          </Link>
        </div>
      </div>
    </div>
  );
}
