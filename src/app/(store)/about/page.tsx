export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">About NovaMart</h1>
      <p className="text-base leading-relaxed text-gray-600">
        NovaMart is a full-stack e-commerce storefront built with Next.js App
        Router, TypeScript, Tailwind CSS, MongoDB with Mongoose, Auth.js, and
        Zustand. We focus on transparent Cash on Delivery ordering, verified
        buyer reviews, and straightforward order tracking.
      </p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-gray-900">
            Verified Quality
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Every product review comes exclusively from customers whose orders
            have been delivered.
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-gray-900">
            7-Day Return Policy
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Changed your mind? Request a return directly from your order
            details page within 7 days of delivery.
          </p>
        </div>
      </div>
    </div>
  );
}
