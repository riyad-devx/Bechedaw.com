"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, Clock3, Loader2, Printer } from "lucide-react"

import { UserDashboardGate } from "@/components/user-dashboard-gate"
import { Button } from "@/components/ui/button"
import {
  apiFetch,
  formatDate,
  formatPrice,
  getImageUrls,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

interface ReceiptListing {
  id?: string
  title?: string
  description?: string
  condition?: string
  category?: string
  price?: number | null
  images?: unknown
}

interface ReceiptPerson {
  name?: string
  email?: string
}

interface OrderReceipt {
  id: string
  status: string
  paymentStatus: string
  amount: number | null
  createdAt?: string
  transactionId?: string | null
  shippingAddress?: string | null
  listing?: ReceiptListing | null
  seller?: ReceiptPerson | null
  buyer?: ReceiptPerson | null
}

function statusBadgeClass(status?: string | null) {
  const value = (status ?? "").toLowerCase()
  if (value === "delivered" || value === "paid") return "bg-[#1F4630] text-[#F7F3EA]"
  if (value === "shipped" || value === "confirmed") return "bg-[#D9E5C6] text-[#14301F]"
  if (value === "cancelled" || value === "failed" || value === "refunded") {
    return "bg-[#8A2F1F]/12 text-[#8A2F1F]"
  }
  return "bg-[#14301F]/8 text-[#14301F]"
}

export default function UserOrderSuccessPage() {
  const params = useParams<{ id: string }>()
  const orderId = params?.id

  const [order, setOrder] = useState<OrderReceipt | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) {
      setIsLoading(false)
      setError("Invalid order id.")
      return
    }
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await apiFetch<{ order?: OrderReceipt | null }>(
          `/user/orders/${encodeURIComponent(String(orderId))}`
        )
        if (cancelled) return
        if (!result?.order) {
          setOrder(null)
          setError("Order not found or you do not have access to it.")
          return
        }
        setOrder(result.order)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "We couldn't load your order receipt. Please try again."
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [orderId])

  if (isLoading) {
    return (
      <UserDashboardGate>
        <div
          className="flex min-h-[40vh] items-center justify-center gap-3 p-8 text-sm text-[#14301F]/70"
          role="status"
        >
          <Loader2 aria-hidden="true" className="size-5 animate-spin text-[#31573F]" />
          Loading order receipt…
        </div>
      </UserDashboardGate>
    )
  }

  if (error || !order) {
    return (
      <UserDashboardGate>
        <div className="p-6 sm:p-8">
          <p
            role="alert"
            className="rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-4 text-sm text-[#8A2F1F]"
          >
            {error ?? "Order not found."}
          </p>
          <Link
            href="/dashboard/user/orders"
            className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630]"
          >
            Return to Orders
          </Link>
        </div>
      </UserDashboardGate>
    )
  }

  const orderStatus = (order.status ?? "pending").toLowerCase()
  const paymentStatus = (order.paymentStatus ?? "pending").toLowerCase()
  const isPaid = paymentStatus === "paid"
  const images = getImageUrls(order.listing?.images)
  const coverImage = images[0]
  const listingId = order.listing?.id

  return (
    <UserDashboardGate>
      <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-3xl">
          <nav className="mb-5">
            <Link
              href={`/dashboard/user/orders/${encodeURIComponent(order.id)}`}
              className="text-sm font-medium text-[#14301F]/70 transition-colors hover:text-[#14301F] hover:underline"
            >
              ← Back to Order Details
            </Link>
          </nav>

          <div className="overflow-hidden rounded-3xl border border-[#14301F]/10 bg-white shadow-[0_16px_48px_-34px_rgba(20,48,31,0.45)]">
            <div className="border-b border-[#14301F]/10 px-6 py-6 sm:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-full",
                      isPaid
                        ? "bg-[#E9EFDF] text-[#1F4630]"
                        : "bg-[#F9F2E4] text-[#8A5B17]"
                    )}
                  >
                    {isPaid ? (
                      <CheckCircle2 aria-hidden="true" className="size-6" />
                    ) : (
                      <Clock3 aria-hidden="true" className="size-6" />
                    )}
                  </span>
                  <div>
                    <h1 className="text-2xl font-semibold text-[#14301F]">
                      {isPaid ? "Payment Receipt" : "Order Summary"}
                    </h1>
                    <p className="mt-1 text-sm text-[#14301F]/65">
                      {isPaid
                        ? "Your payment has been recorded for this order."
                        : "This order is not marked as paid yet."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
                      statusBadgeClass(orderStatus)
                    )}
                  >
                    Order: {orderStatus}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
                      statusBadgeClass(paymentStatus)
                    )}
                  >
                    Payment: {paymentStatus}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-7 px-6 py-7 sm:px-8">
              {/* Listing */}
              <section aria-labelledby="receipt-listing">
                <h2
                  id="receipt-listing"
                  className="text-xs font-semibold tracking-wide text-[#14301F]/60 uppercase"
                >
                  Item
                </h2>
                <div className="mt-3 flex flex-col gap-4 rounded-2xl border border-[#14301F]/10 bg-white p-4 sm:flex-row sm:items-center">
                  {coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={coverImage}
                      alt={order.listing?.title ?? "Ordered item"}
                      className="h-24 w-full shrink-0 rounded-xl border border-[#14301F]/10 object-cover sm:w-32"
                    />
                  ) : (
                    <div className="grid h-24 w-full shrink-0 place-items-center rounded-xl border border-dashed border-[#14301F]/15 bg-gray-50 text-xs text-[#14301F]/50 sm:w-32">
                      No image
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#14301F]">
                      {order.listing?.title || "Listing unavailable"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#14301F]/65">
                      <span>
                        Condition:{" "}
                        <span className="font-medium capitalize text-[#14301F]">
                          {(order.listing?.condition || "Used").replace(/-/g, " ")}
                        </span>
                      </span>
                      <span>
                        Category:{" "}
                        <span className="font-medium text-[#14301F]">
                          {order.listing?.category || "—"}
                        </span>
                      </span>
                      <span>
                        Listed price:{" "}
                        <span className="font-medium text-[#14301F]">
                          ৳{formatPrice(order.listing?.price)}
                        </span>
                      </span>
                    </div>
                    {listingId ? (
                      <Link
                        href={`/listing/${encodeURIComponent(String(listingId))}`}
                        className="mt-3 inline-flex text-sm font-semibold text-[#1F4630] hover:underline"
                      >
                        View listing page
                      </Link>
                    ) : null}
                  </div>
                </div>
              </section>

              {/* Order details */}
              <section aria-labelledby="receipt-details">
                <h2
                  id="receipt-details"
                  className="text-xs font-semibold tracking-wide text-[#14301F]/60 uppercase"
                >
                  Order Details
                </h2>
                <dl className="mt-3 grid gap-x-6 gap-y-4 rounded-2xl border border-[#14301F]/10 bg-white p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[#14301F]/60">Order ID</dt>
                    <dd className="mt-1 break-all font-mono text-xs font-semibold text-[#14301F]">
                      {order.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Order Date</dt>
                    <dd className="mt-1 font-medium text-[#14301F]">
                      {formatDate(order.createdAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Transaction ID</dt>
                    <dd className="mt-1 break-all font-mono text-xs font-semibold text-[#14301F]">
                      {order.transactionId || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Payment Method</dt>
                    <dd className="mt-1 font-medium text-[#14301F]">Stripe</dd>
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Buyer</dt>
                    <dd className="mt-1 font-medium text-[#14301F]">
                      {order.buyer?.name || "—"}
                    </dd>
                    {order.buyer?.email ? (
                      <dd className="text-xs text-[#14301F]/60">{order.buyer.email}</dd>
                    ) : null}
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Seller</dt>
                    <dd className="mt-1 font-medium text-[#14301F]">
                      {order.seller?.name || "—"}
                    </dd>
                    {order.seller?.email ? (
                      <dd className="text-xs text-[#14301F]/60">{order.seller.email}</dd>
                    ) : null}
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[#14301F]/60">Shipping Address</dt>
                    <dd className="mt-1 whitespace-pre-wrap font-medium text-[#14301F]">
                      {order.shippingAddress || "—"}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Total */}
              <section
                aria-labelledby="receipt-total"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#E9EFDF] px-5 py-4"
              >
                <div>
                  <h2
                    id="receipt-total"
                    className="text-xs font-semibold tracking-wide text-[#14301F]/65 uppercase"
                  >
                    Total Amount
                  </h2>
                  <p className="mt-1 text-sm text-[#14301F]/70">
                    {isPaid ? "Paid via Stripe" : "Payment pending"}
                  </p>
                </div>
                <p className="text-2xl font-semibold text-[#14301F]">
                  ৳{formatPrice(order.amount)}
                </p>
              </section>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/dashboard/user/orders/${encodeURIComponent(order.id)}`}
                  className="inline-flex items-center justify-center rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630]"
                >
                  View Order Details
                </Link>
                <Button
                  variant="outline"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#14301F]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#14301F] hover:bg-gray-50"
                  onClick={() => window.print()}
                >
                  <Printer aria-hidden="true" className="size-4" />
                  Print / Save Receipt
                </Button>
                <Link
                  href="/dashboard/user/orders"
                  className="inline-flex items-center justify-center rounded-full border border-[#14301F]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#14301F] transition hover:bg-gray-50"
                >
                  All Orders
                </Link>
              </div>
              <p className="text-xs text-[#14301F]/55">
                Tip: use your browser&apos;s print dialog and choose
                &quot;Save as PDF&quot; to download a copy of this receipt.
              </p>
            </div>
          </div>
        </div>
      </div>
    </UserDashboardGate>
  )
}
