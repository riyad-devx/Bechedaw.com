"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import LoadingShimmer from "@/components/ui/shimmer-card"
import { UserDashboardGate } from "@/components/user-dashboard-gate"
import { apiFetch, formatDate, formatPrice } from "@/lib/server-api"
import { cn } from "@/lib/utils"

interface OrderItem {
  id?: string
  _id?: string
  title: string
  amount: number
  paymentStatus: string
  status: string
  createdAt?: string
}

function badgeClass(status: string) {
  const value = status.toLowerCase()
  if (value === "delivered" || value === "paid") return "bg-[#1F4630] text-[#F7F3EA]"
  if (value === "shipped" || value === "confirmed") return "bg-[#D9E5C6] text-[#14301F]"
  if (value === "cancelled" || value === "failed" || value === "refunded") return "bg-[#8A2F1F]/12 text-[#8A2F1F]"
  return "bg-[#14301F]/8 text-[#14301F]"
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await apiFetch<{ orders?: OrderItem[] }>("/api/user/orders")
        if (cancelled) return
        setOrders(result?.orders ?? [])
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
        <div>
          <h1 className="text-2xl font-semibold text-[#14301F]">My Orders</h1>
          <p className="mt-1 text-sm text-[#14301F]/65">
            Track your purchases, confirm delivery, and review delivered items.
          </p>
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
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4 rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#14301F]/20 bg-white/70 p-8 text-center">
            <p className="text-sm text-[#14301F]/70">No orders yet.</p>
            <Link
              href="/browse"
              className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/70">
            <table className="min-w-full divide-y divide-[#14301F]/10 text-left text-sm">
              <thead className="bg-[#F7F3EA] text-xs text-[#14301F]/70 uppercase">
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
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id ?? order._id} className="transition-colors hover:bg-[#F2E8D8]">
                    <td className="p-4 font-mono text-xs text-[#14301F]/70">
                      {((order.id ?? order._id)?.toString() ?? "---").slice(-8)}
                    </td>
                    <td className="p-4 font-medium text-[#14301F]">
                      {order.title}
                    </td>
                    <td className="p-4 text-[#14301F]">৳{formatPrice(order.amount)}</td>
                    <td className="p-4">
                      <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeClass(order.paymentStatus))}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeClass(order.status))}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-[#14301F]/65">{formatDate(order.createdAt)}</td>
                    <td className="p-4">
                      <Link
                        href={`/dashboard/user/orders/${order.id}`}
                        className="text-sm font-semibold text-[#1F4630] hover:underline"
                      >
                        View Details
                      </Link>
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
