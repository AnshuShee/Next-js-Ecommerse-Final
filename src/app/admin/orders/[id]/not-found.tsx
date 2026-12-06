import Link from "next/link";

export default function AdminOrderNotFound() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
      <h1 className="text-xl font-bold text-slate-900">Order Not Found</h1>
      <Link
        href="/admin/orders"
        className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
      >
        Back to Orders
      </Link>
    </div>
  );
}
