export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Contact Us</h1>
      <p className="text-sm text-gray-600">
        Have questions about an order, product availability, or returns? Reach
        out to our support team.
      </p>
      <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4 text-sm text-gray-700">
        <div>
          <span className="font-semibold text-gray-900">Support Email:</span>{" "}
          support@novamart.example.com
        </div>
        <div>
          <span className="font-semibold text-gray-900">Phone:</span> +1 (555)
          019-2834
        </div>
        <div>
          <span className="font-semibold text-gray-900">Hours:</span> Monday –
          Saturday, 9:00 AM – 6:00 PM
        </div>
      </div>
    </div>
  );
}
