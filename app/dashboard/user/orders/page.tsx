"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/server-api"
import { cn } from "@/lib/utils"
import LoadingShimmer from "@/components/ui/shimmer-card"
import { UserDashboardGate } from "@/components/user-dashboard-gate"

interface OrderItem {
  id: string
  title: string
  amount: number
  paymentStatus: string
  status: string
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const result = await apiFetch<{ orders: OrderItem[] }>("/api/user/orders")
        setOrders(result?.orders || [])
        setIsLoading(false)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your orders. Please try again."
        )
        setIsLoading(false)
      }
    }

    load()
  }, [])

  const tableSection = (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-[#14301F] mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <p className="text-sm text-[#14301F]/70">No orders yet. Start browsing listings and make a purchase!</p>
      ) : (
        <table className="min-w-full divide-y divide-[#14301F]/10">
          <thead>
            <tr className="text-xs text-[#14301F]/70 bg-[#F7F3EA]">
              <th className="p-4 text-left">Order</th>
              <th className="p-4 text-left">Listing</th>
              <th className="p-4 text-left">Amount</th>
              <th className="p-4 text-left">Payment</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-[#F2E8D8] transition-colors">
                <td className="p-4">{order.id.substring(0, 8)}...</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[#14301F]">{order.title}</span>
                  </div>
                </td>
                <td className="p-4">${order.amount}</td>
                <td className="p-4">
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                    order.paymentStatus === "paid" ? "bg-[#10B981] text-white" : "bg-[#F59E0B] text-[#14301F]",
                    order.paymentStatus === "failed" ? "bg-[#EF4444] text-white" : ""
                  )}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="p-4">
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                    order.status === "delivered" ? "bg-[#10B981] text-white" : "bg-[#14301F] text-white",
                    order.status === "shipped" ? "bg-[#F59E0B] text-[#14301F]" : ""
                  )}>
                    {order.status}
                  </span>
                </td>
                <td className="p-4">
                  <a
                    href={`/dashboard/user/orders/${order.id}`}
                    className="text-sm text-[#14301F] hover:underline"
                  >
                    View Details
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )

  return (
    <UserDashboardGate>
      <div>
        {isLoading && (
          <div className="p-8">
            <div className="flex gap-4">
              <LoadingShimmer className="h-6 w-40" />
              <LoadingShimmer className="h-6 w-60" />
              <LoadingShimmer className="h-6 w-80" />
            </div>
          </div>
        )}

        {error && (
          <div className="p-8">
            <p className="text-sm text-red-600">{error}</p>
            <a href="/dashboard/user" className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]">
              Return to Dashboard
            </a>
          </div>
        )}

        {!isLoading && !error && tableSection}
      </div>
    </UserDashboardGate>
  )
}
