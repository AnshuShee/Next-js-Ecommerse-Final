import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
      <h1 className="text-2xl font-bold text-gray-900">Order Not Found</h1>
      <p className="mt-2 text-sm text-gray-600">
        We couldn&apos;t find this order or you don&apos;t have permission to view it.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-block rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
