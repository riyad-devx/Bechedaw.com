"use client"

import { useEffect, useState } from "react"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  Order,
  extractList,
  formatPrice,
  formatDate,
  getOrderListingTitle,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

export default function SellerMyPurchasesPage() {
  const user = useSessionUser()
  const userId = user?.id

  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) {
      setIsLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      try {
        const result = await apiFetch<unknown>("/api/order/buyer")
        if (cancelled) return
        setOrders(extractList<Order>(result, "orders"))
        setError(null)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your purchase orders."
        )
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [userId])

  if (isLoading) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <p role="alert" className="text-sm text-[#8A2F1F]">{error}</p>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">
        Please log in to view your purchases.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#14301F]">My Purchases</h1>
        <p className="text-sm text-[#14301F]/70">
          Orders where you are the buyer.
        </p>
      </div>

      <div>
        {orders.length === 0
          ? (
            <div className="p-8 text-center text-[#14301F]/70">
              <p>No purchases yet. Browse listings and place orders to see them here.</p>
            </div>
          )
          : (
            <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                  <tr>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Listing</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment Status</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order._id ?? order.id ?? "order"}
                      className="border-t border-[#14301F]/10"
                    >
                      <td className="px-4 py-3 text-[#14301F]/80">
                        {order.sellerName ?? order.sellerId ?? "Unknown seller"}
                      </td>
                      <td className="px-4 py-3 text-[#14301F]/80">
                        {getOrderListingTitle(order)}
                      </td>
                      <td className="px-4 py-3 text-[#14301F]/80">
                        {formatPrice(order.amount)}
                      </td>
                      <td className="px-4 py-3 text-[#14301F]/80">
                        {order.paymentStatus ?? "pending"}
                      </td>
                      <td className="px-4 py-3 text-[#14301F]/80">
                        {order.status ?? "pending"}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-[#14301F]/70">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {orders.length > 0 && (
          <div className="mt-4 text-sm text-[#14301F]/70">
            <p>Total purchases: {orders.length}</p>
          </div>
        )}
    </div>
  )
}