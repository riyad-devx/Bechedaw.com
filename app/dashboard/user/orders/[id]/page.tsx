"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import LoadingShimmer from "@/components/ui/shimmer-card"
import { useToast } from "@/components/ui/toast"
import { UserDashboardGate } from "@/components/user-dashboard-gate"
import { apiFetch, formatDate, formatPrice, getImageUrls } from "@/lib/server-api"
import { cn } from "@/lib/utils"

interface ListingDetails {
  id: string
  title: string
  description: string
  condition: string
  price: number
  images: string[]
  category: string
}

interface OrderPerson {
  name: string
  email: string
}

interface OrderDetails {
  id: string
  status: string
  paymentStatus: string
  amount: number
  createdAt: string
  listing: ListingDetails | null
  seller: OrderPerson | null
  buyer: OrderPerson | null
  shippingAddress: string
  transactionId?: string | null
  hasReview: boolean
}

function statusClass(status: string) {
  const value = status.toLowerCase()
  if (value === "delivered" || value === "paid") return "bg-[#1F4630] text-[#F7F3EA]"
  if (value === "shipped" || value === "confirmed") return "bg-[#D9E5C6] text-[#14301F]"
  if (value === "cancelled" || value === "failed" || value === "refunded") return "bg-[#8A2F1F]/12 text-[#8A2F1F]"
  return "bg-[#14301F]/8 text-[#14301F]"
}

export default function UserOrderDetailsPage() {
  const params = useParams<{ id: string }>()
  const orderId = params.id
  const { addToast } = useToast()

  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isDelivering, setIsDelivering] = useState(false)
  const [isReviewing, setIsReviewing] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")

  const loadOrder = useCallback(async () => {
    setError(null)
    try {
      const result = await apiFetch<{ order: OrderDetails | null }>(
        `/user/orders/${encodeURIComponent(orderId)}`
      )
      if (!result.order) {
        setOrder(null)
        setError("Order not found or you do not have access to it.")
      } else {
        setOrder(result.order)
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't load order details. Please try again."
      )
    } finally {
      setIsLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    setIsLoading(true)
    void loadOrder()
  }, [loadOrder])

  async function handleMarkDelivered() {
    if (!order) return
    setIsDelivering(true)
    setActionError(null)
    setActionMessage(null)
    try {
      await apiFetch(`/order/${encodeURIComponent(order.id)}/mark-delivered`, {
        method: "PATCH",
      })
      const message = "Order marked as delivered. You can now leave a review."
      setActionMessage(message)
      addToast({
        title: "Order delivered",
        description: message,
        type: "success",
      })
      await loadOrder()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not mark the order as delivered."
      setActionError(message)
      addToast({
        title: "Could not mark as delivered",
        description: message,
        type: "error",
      })
    } finally {
      setIsDelivering(false)
    }
  }

  async function handleSubmitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!order) return
    if (!comment.trim()) {
      const message = "Please write a short review before submitting."
      setActionError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      return
    }
    setIsReviewing(true)
    setActionError(null)
    setActionMessage(null)
    try {
      await apiFetch('/review', {
        method: "POST",
        body: { orderId: orderId, rating, comment },
      })
      const message = "Thank you — your review was submitted."
      setActionMessage(message)
      addToast({
        title: "Review submitted",
        description: message,
        type: "success",
      })
      setComment("")
      await loadOrder()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not submit your review."
      setActionError(message)
      addToast({
        title: "Could not submit review",
        description: message,
        type: "error",
      })
    } finally {
      setIsReviewing(false)
    }
  }

  if (isLoading) {
    return (
      <UserDashboardGate>
        <div className="p-4">
          <div className="flex flex-wrap gap-4">
            <LoadingShimmer className="h-8 w-48" />
            <LoadingShimmer className="h-8 w-64" />
            <LoadingShimmer className="h-8 w-80" />
          </div>
        </div>
      </UserDashboardGate>
    )
  }

  if (error || !order) {
    return (
      <UserDashboardGate>
        <div className="p-4">
          <p role="alert" className="rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-4 text-sm text-[#8A2F1F]">
            {error ?? "Order not found or you are not authorized to view it."}
          </p>
          <Link
            href="/dashboard/user/orders"
            className="mt-4 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
          >
            Return to Orders
          </Link>
        </div>
      </UserDashboardGate>
    )
  }

  const images = getImageUrls(order.listing?.images)

  return (
    <UserDashboardGate>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link
              href="/dashboard/user/orders"
              className="text-sm font-medium text-[#55745D] hover:text-[#14301F] hover:underline"
            >
              ← Back to My Orders
            </Link>
            <h1 className="mt-2 text-2xl font-semibold text-[#14301F]">
              Order #{order.id.slice(-8)}
            </h1>
            <p className="mt-1 text-sm text-[#14301F]/60">Placed {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
                statusClass(order.status)
              )}
            >
              {order.status}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
                statusClass(order.paymentStatus)
              )}
            >
              Payment: {order.paymentStatus}
            </span>
            <Link
              href={`/dashboard/user/orders/${encodeURIComponent(order.id)}/success`}
              className="inline-flex items-center rounded-full border border-[#14301F]/15 bg-white px-3 py-1 text-xs font-semibold text-[#14301F] transition hover:bg-gray-50"
            >
              View Receipt
            </Link>
          </div>
        </div>

        {actionMessage ? (
          <p role="status" className="rounded-xl border border-[#1F4630]/20 bg-[#E9EFDF] p-4 text-sm text-[#14301F]">
            {actionMessage}
          </p>
        ) : null}
        {actionError ? (
          <p role="alert" className="rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-4 text-sm text-[#8A2F1F]">
            {actionError}
          </p>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-6">
            <h2 className="text-lg font-semibold text-[#14301F]">Listing Details</h2>

            {order.listing ? (
              <>
                {images.length > 0 ? (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                    {images.map((image, index) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={`${image}-${index}`}
                        src={image}
                        alt={`${order.listing?.title ?? "Listing"} image ${index + 1}`}
                        className="h-28 w-36 shrink-0 rounded-xl border border-[#14301F]/10 object-cover"
                      />
                    ))}
                  </div>
                ) : null}

                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-[#14301F]/60">Title</dt>
                    <dd className="mt-1 font-medium text-[#14301F]">{order.listing.title}</dd>
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Condition</dt>
                    <dd className="mt-1 font-medium text-[#14301F] capitalize">
                      {(order.listing.condition || "Used").replace(/-/g, " ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Item price</dt>
                    <dd className="mt-1 font-medium text-[#14301F]">৳{formatPrice(order.listing.price)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#14301F]/60">Category</dt>
                    <dd className="mt-1 font-medium text-[#14301F]">{order.listing.category || "—"}</dd>
                  </div>
                </dl>

                <div className="mt-5 rounded-xl bg-white p-4">
                  <p className="text-xs font-semibold tracking-wide text-[#14301F]/60 uppercase">Description</p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#14301F]/80">
                    {order.listing.description}
                  </p>
                </div>

                <Link
                  href={`/listing/${order.listing.id}`}
                  className="mt-4 inline-flex text-sm font-semibold text-[#1F4630] hover:underline"
                >
                  View listing page
                </Link>
              </>
            ) : (
              <p className="mt-3 text-sm text-[#14301F]/65">
                The listing for this order is no longer available.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-6">
            <h2 className="text-lg font-semibold text-[#14301F]">Order Information</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-[#14301F]/60">Amount</dt>
                  <dd className="mt-1 font-semibold text-[#14301F]">৳{formatPrice(order.amount)}</dd>
                </div>
                <div>
                  <dt className="text-[#14301F]/60">Payment Status</dt>
                  <dd className="mt-1 font-medium capitalize text-[#14301F]">
                    {order.paymentStatus || "pending"}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-[#14301F]/60">Seller</dt>
                <dd className="mt-1 font-medium text-[#14301F]">{order.seller?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[#14301F]/60">Buyer</dt>
                <dd className="mt-1 font-medium text-[#14301F]">{order.buyer?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[#14301F]/60">Transaction ID</dt>
                <dd className="mt-1 break-all font-mono text-xs font-medium text-[#14301F]">
                  {order.transactionId || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[#14301F]/60">Shipping Address</dt>
                <dd className="mt-1 whitespace-pre-wrap font-medium text-[#14301F]">
                  {order.shippingAddress || "—"}
                </dd>
              </div>
            </dl>

            {order.status === "shipped" ? (
              <div className="mt-6 rounded-xl border border-[#14301F]/10 bg-white p-4">
                <p className="text-sm leading-relaxed text-[#14301F]/75">
                  The seller marked this item as shipped. Once you receive it, confirm
                  delivery so you can leave a review.
                </p>
                <button
                  type="button"
                  onClick={() => void handleMarkDelivered()}
                  disabled={isDelivering}
                  className="mt-3 rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630] disabled:opacity-60"
                >
                  {isDelivering ? "Marking delivered…" : "Mark as Delivered"}
                </button>
              </div>
            ) : null}

            {order.status === "delivered" && !order.hasReview ? (
              <form onSubmit={handleSubmitReview} className="mt-6 rounded-xl border border-[#14301F]/10 bg-white p-4">
                <h3 className="text-sm font-semibold text-[#14301F]">Leave a Review</h3>
                <label className="mt-3 block text-xs font-semibold tracking-wide text-[#14301F]/65 uppercase">
                  Rating
                  <select
                    value={rating}
                    onChange={(event) => setRating(Number(event.target.value))}
                    className="mt-1.5 block h-10 w-full rounded-lg border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F]"
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {value} {value === 1 ? "star" : "stars"}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mt-3 block text-xs font-semibold tracking-wide text-[#14301F]/65 uppercase">
                  Comment
                  <textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    rows={3}
                    maxLength={1000}
                    required
                    placeholder="Share your experience with this item and seller"
                    className="mt-1.5 block w-full rounded-lg border border-[#14301F]/15 bg-white px-3 py-2 text-sm text-[#14301F]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isReviewing || !comment.trim()}
                  className="mt-3 rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630] disabled:opacity-60"
                >
                  {isReviewing ? "Submitting…" : "Submit Review"}
                </button>
              </form>
            ) : null}

            {order.status === "delivered" && order.hasReview ? (
              <p className="mt-6 rounded-xl border border-[#1F4630]/15 bg-[#E9EFDF] p-4 text-sm text-[#14301F]">
                You already submitted a review for this delivered order.
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </UserDashboardGate>
  )
}
