"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { RefreshCw } from "lucide-react"

import LoadingShimmer from "@/components/ui/shimmer-card"
import { UserDashboardGate } from "@/components/user-dashboard-gate"
import { apiFetch, extractList, formatDate, formatPrice } from "@/lib/server-api"
import { cn } from "@/lib/utils"

interface RawOrder {
  id?: string
  _id?: string
  title?: string | null
  listingTitle?: string | null
  amount?: number | null
  paymentStatus?: string | null
  status?: string | null
  createdAt?: string
  transactionId?: string | null
}

interface OrderItem {
  id: string
  title: string
  amount: number | null
  paymentStatus: string
  status: string
  createdAt?: string
}

function normalizeOrders(payload: unknown): OrderItem[] {
  return extractList<RawOrder>(payload, "orders")
    .map((order) => {
      const id = String(order.id ?? order._id ?? "")
      return {
        id,
        title: order.title ?? order.listingTitle ?? "Untitled listing",
        amount: typeof order.amount === "number" ? order.amount : null,
        paymentStatus: (order.paymentStatus ?? "pending").toLowerCase(),
        status: (order.status ?? "pending").toLowerCase(),
        createdAt: order.createdAt,
      }
    })
    .filter((order) => order.id.length > 0)
}

function badgeClass(status: string) {
  const value = status.toLowerCase()
  if (value === "delivered" || value === "paid") return "bg-[#1F4630] text-[#F7F3EA]"
  if (value === "shipped" || value === "confirmed") return "bg-[#D9E5C6] text-[#14301F]"
  if (value === "cancelled" || value === "failed" || value === "refunded") {
    return "bg-[#8A2F1F]/12 text-[#8A2F1F]"
  }
  return "bg-[#14301F]/8 text-[#14301F]"
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await apiFetch<unknown>("/user/orders")
        if (cancelled) return
        setOrders(normalizeOrders(result))
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your orders. Please try again."
        )
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return (
    <UserDashboardGate>
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#14301F]">My Orders</h1>
            <p className="mt-1 text-sm text-[#14301F]/65">
              Track your purchases, confirm delivery, and review delivered items.
              {!isLoading && !error ? (
                <span className="ml-1 font-medium text-[#14301F]">
                  {orders.length} {orders.length === 1 ? "order" : "orders"} found.
                </span>
              ) : null}
            </p>
          </div>
          <button
            type="button"
            onClick={reload}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#14301F]/15 bg-white px-4 py-2 text-sm font-semibold text-[#14301F] transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              aria-hidden="true"
              className={cn("size-4", isLoading && "animate-spin")}
            />
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3" role="status" aria-busy="true">
            <LoadingShimmer className="h-12 w-full" />
            <LoadingShimmer className="h-14 w-full" />
            <LoadingShimmer className="h-14 w-full" />
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-[#8A2F1F]/20 bg-white p-6">
            <p className="text-sm text-[#8A2F1F]">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-4 rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630]"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#14301F]/20 bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#14301F]">No orders yet.</p>
            <p className="mt-1 text-sm text-[#14301F]/65">
              Orders you place will appear here with their payment and delivery
              status.
            </p>
            <Link
              href="/browse"
              className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630]"
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white">
            <table className="min-w-full divide-y divide-[#14301F]/10 text-left text-sm">
              <thead className="bg-gray-50 text-xs text-[#14301F]/70 uppercase">
                <tr>
                  <th className="p-4">Order</th>
                  <th className="p-4">Listing</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Placed</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#14301F]/8">
                {orders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-gray-50">
                    <td className="p-4 font-mono text-xs text-[#14301F]/70">
                      #{order.id.slice(-8)}
                    </td>
                    <td className="p-4 font-medium text-[#14301F]">
                      {order.title}
                    </td>
                    <td className="p-4 text-[#14301F]">৳{formatPrice(order.amount)}</td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                          badgeClass(order.paymentStatus)
                        )}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                          badgeClass(order.status)
                        )}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-[#14301F]/65">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href={`/dashboard/user/orders/${encodeURIComponent(order.id)}`}
                          className="text-sm font-semibold text-[#1F4630] hover:underline"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/dashboard/user/orders/${encodeURIComponent(order.id)}/success`}
                          className="text-sm font-medium text-[#14301F]/70 hover:text-[#14301F] hover:underline"
                        >
                          Receipt
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </UserDashboardGate>
  )
}
