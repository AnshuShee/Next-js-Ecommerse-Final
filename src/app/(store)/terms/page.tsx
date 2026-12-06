export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">
        Terms &amp; Conditions
      </h1>
      <div className="space-y-4 text-sm leading-relaxed text-gray-600">
        <p>
          1. <strong>Orders &amp; Payment:</strong> All orders placed on
          NovaMart use Cash on Delivery (COD). Payment is collected upon
          delivery.
        </p>
        <p>
          2. <strong>Cancellations:</strong> Orders may be cancelled while in
          Pending or Confirmed status. Once shipped, orders cannot be cancelled.
        </p>
        <p>
          3. <strong>Returns:</strong> Delivered items are eligible for return
          requests within 7 days of delivery. Approved returns restore inventory
          and record a refund entry.
        </p>
        <p>
          4. <strong>Reviews:</strong> Only verified buyers with a delivered
          order for a product may submit a review.
        </p>
      </div>
    </div>
  );
}
