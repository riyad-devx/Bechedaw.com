"use client"

import { useCallback, useEffect, useState } from "react"

import { useToast } from "@/components/ui/toast"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  extractList,
  formatDate,
  formatPrice,
  getOrderBuyerLabel,
  getOrderId,
  getOrderListingTitle,
  type Order,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

function badgeClass(value?: string | null) {
  const status = (value ?? "").toLowerCase()
  if (status === "paid" || status === "delivered") return "bg-[#1F4630] text-[#F7F3EA]"
  if (status === "shipped" || status === "confirmed") return "bg-[#D9E5C6] text-[#14301F]"
  if (status === "cancelled" || status === "failed" || status === "refunded") {
    return "bg-[#8A2F1F]/12 text-[#8A2F1F]"
  }
  return "bg-[#14301F]/8 text-[#14301F]"
}

export default function SellerMySalesPage() {
  const { addToast } = useToast()
  const user = useSessionUser()
  const userId = user?.id

  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!userId) {
      setIsLoading(false)
      return
    }
    setError(null)
    try {
      const result = await apiFetch<unknown>("/order/seller")
      setOrders(extractList<Order>(result, "orders"))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "We couldn't load your sales orders."
      )
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    setIsLoading(true)
    void load()
  }, [load])

  async function updateStatus(orderId: string, status: "shipped" | "cancelled") {
    setUpdatingId(orderId)
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/order/${encodeURIComponent(orderId)}/status`, {
        method: "PATCH",
        body: { status },
      })
      const message =
        status === "shipped"
          ? "Order marked as shipped. The buyer can now confirm delivery."
          : "Unpaid order cancelled."
      setNotice(message)
      addToast({
        title: status === "shipped" ? "Order shipped" : "Order cancelled",
        description: message,
        type: "success",
      })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not update the order status."
      setError(message)
      addToast({
        title: "Order update failed",
        description: message,
        type: "error",
      })
    } finally {
      setUpdatingId(null)
    }
  }

  if (!userId) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">
        Please log in to view your sales.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#14301F]">My Sales</h1>
        <p className="mt-1 text-sm text-[#14301F]/70">
          Orders where you are the seller. Cancel unpaid pending orders or mark paid
          confirmed orders as shipped.
        </p>
      </div>

      {notice ? (
        <p role="status" className="rounded-xl border border-[#1F4630]/20 bg-[#E9EFDF] p-3.5 text-sm text-[#14301F]">
          {notice}
        </p>
      ) : null}
      {error ? (
        <div role="alert" className="rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-3.5 text-sm text-[#8A2F1F]">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true)
              void load()
            }}
            className="mt-3 rounded-full bg-[#14301F] px-4 py-1.5 text-xs font-semibold text-[#F7F3EA]"
          >
            Try again
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="p-8 text-sm text-[#14301F]/70">Loading sales…</div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#14301F]/20 bg-white/70 p-8 text-center text-sm text-[#14301F]/70">
          No sales yet. Orders where you are the seller will appear here.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/70">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Listing</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const orderId = getOrderId(order)
                const status = (order.status ?? "pending").toLowerCase()
                const paymentStatus = (order.paymentStatus ?? "unpaid").toLowerCase()
                const canCancel = status === "pending" && paymentStatus !== "paid"
                const canShip = status === "confirmed" && paymentStatus === "paid"
                const busy = updatingId === orderId

                return (
                  <tr
                    key={orderId ?? "order"}
                    className="border-t border-[#14301F]/10"
                  >
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {getOrderBuyerLabel(order)}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#14301F]">
                      {getOrderListingTitle(order)}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      ৳{formatPrice(order.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeClass(paymentStatus))}>
                        {paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeClass(status))}>
                        {status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#14301F]/70">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {orderId && canShip ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void updateStatus(orderId, "shipped")}
                          className="rounded-full bg-[#14301F] px-4 py-1.5 text-xs font-semibold text-[#F7F3EA] hover:bg-[#1F4630] disabled:opacity-60"
                        >
                          {busy ? "Updating…" : "Mark Shipped"}
                        </button>
                      ) : orderId && canCancel ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            if (window.confirm("Cancel this unpaid order?")) {
                              void updateStatus(orderId, "cancelled")
                            }
                          }}
                          className="rounded-full border border-red-600/60 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-60"
                        >
                          {busy ? "Updating…" : "Cancel Order"}
                        </button>
                      ) : (
                        <span className="text-xs text-[#14301F]/50">
                          {status === "confirmed" && paymentStatus !== "paid"
                            ? "Awaiting payment"
                            : "No action needed"}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && orders.length > 0 ? (
        <p className="text-sm text-[#14301F]/70">Total orders: {orders.length}</p>
      ) : null}
    </div>
  )
}
