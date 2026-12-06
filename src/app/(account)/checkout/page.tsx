"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartAction } from "@/actions/cart.actions";
import { placeOrderAction } from "@/actions/order.actions";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/order";
import { calculateShippingFee, formatPrice } from "@/lib/utils";

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const clearCart = useCartStore((s) => s.clearCart);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
  });

  if (!hasHydrated) {
    return <div className="h-64 animate-pulse rounded-2xl bg-gray-200" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-gray-400" />
        <h1 className="mt-3 text-xl font-bold text-gray-900">
          Your cart is empty
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Add items to your cart before checking out.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Shop Products
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const onSubmit = async (values: CheckoutInput) => {
    setServerError(null);

    // Ensure DB cart is up-to-date before server-side order creation
    await syncCartAction(
      items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      })),
      "replace"
    );

    const res = await placeOrderAction(values);
    if (res && !res.success) {
      setServerError(res.message);
      return;
    }

    clearCart();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-7"
          noValidate
        >
          <h2 className="text-lg font-semibold text-gray-900">
            Shipping Address
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-fullName"
                className="block text-sm font-medium text-gray-700"
              >
                Full Name
              </label>
              <input
                id="checkout-fullName"
                type="text"
                aria-describedby={
                  errors.fullName ? "checkout-fullName-err" : undefined
                }
                {...register("fullName")}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
              {errors.fullName && (
                <p
                  id="checkout-fullName-err"
                  role="alert"
                  className="mt-1 text-xs text-red-600"
                >
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-sm font-medium text-gray-700"
              >
                Phone Number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                aria-describedby={
                  errors.phone ? "checkout-phone-err" : undefined
                }
                {...register("phone")}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
              {errors.phone && (
                <p
                  id="checkout-phone-err"
                  role="alert"
                  className="mt-1 text-xs text-red-600"
                >
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-addressLine"
              className="block text-sm font-medium text-gray-700"
            >
              Address Line
            </label>
            <input
              id="checkout-addressLine"
              type="text"
              aria-describedby={
                errors.addressLine ? "checkout-addressLine-err" : undefined
              }
              {...register("addressLine")}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
            />
            {errors.addressLine && (
              <p
                id="checkout-addressLine-err"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.addressLine.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="checkout-city"
                className="block text-sm font-medium text-gray-700"
              >
                City
              </label>
              <input
                id="checkout-city"
                type="text"
                aria-describedby={errors.city ? "checkout-city-err" : undefined}
                {...register("city")}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
              {errors.city && (
                <p
                  id="checkout-city-err"
                  role="alert"
                  className="mt-1 text-xs text-red-600"
                >
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-state"
                className="block text-sm font-medium text-gray-700"
              >
                State
              </label>
              <input
                id="checkout-state"
                type="text"
                aria-describedby={
                  errors.state ? "checkout-state-err" : undefined
                }
                {...register("state")}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
              {errors.state && (
                <p
                  id="checkout-state-err"
                  role="alert"
                  className="mt-1 text-xs text-red-600"
                >
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-pincode"
                className="block text-sm font-medium text-gray-700"
              >
                Pincode / ZIP
              </label>
              <input
                id="checkout-pincode"
                type="text"
                aria-describedby={
                  errors.pincode ? "checkout-pincode-err" : undefined
                }
                {...register("pincode")}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
              {errors.pincode && (
                <p
                  id="checkout-pincode-err"
                  role="alert"
                  className="mt-1 text-xs text-red-600"
                >
                  {errors.pincode.message}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <Banknote className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Payment Method: Cash on Delivery (COD)
                </p>
                <p className="text-xs text-gray-600">
                  Pay in cash when your order is delivered.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-gray-900 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {isSubmitting ? "Placing Order..." : `Place Order (${formatPrice(total)})`}
          </button>
        </form>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Order Summary
            </h2>
            <ul className="divide-y divide-gray-100">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-medium text-gray-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.variant} &times; {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t border-gray-200 pt-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>
                  {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-bold text-gray-900">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
