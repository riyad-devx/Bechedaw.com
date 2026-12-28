"use client"

import { useEffect, useState } from "react"

import {
  fetchAdminOverview,
  type AdminOverview,
  fetchAdminOrders,
  type AdminOrder,
} from "@/lib/admin-api"
import { cn } from "@/lib/utils"

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersError, setOrdersError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await fetchAdminOverview()
        if (!cancelled) {
          setOverview(data)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load overview")
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    async function loadOrders() {
      try {
        const data = await fetchAdminOrders()
        if (!cancelled) {
          setOrders(data)
          setOrdersError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setOrdersError(err instanceof Error ? err.message : "Failed to load orders")
        }
      } finally {
        setOrdersLoading(false)
      }
    }

    load()
    loadOrders()

    return () => {
      cancelled = true
    }
  }, [])

  // Helper to format number with commas
  const formatNum = (n: number | null | undefined) =>
    typeof n === "number" ? n.toLocaleString("en-US") : "0"

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-sm text-[#14301F]/70">Loading...</div>
      </div>
    )
  }

  if (error || !overview) {
    return (
      <div className="p-8">
        <p role="alert" className="text-sm text-[#8A2F1F]">
          {error ?? "Failed to load overview"}
        </p>
      </div>
    )
  }

  // Chart data from order statuses
  const orderStatusCounts = {
    pending: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  }

  orders.forEach((order) => {
    const status = order.status?.toLowerCase() || "pending"
    if (orderStatusCounts[status as keyof typeof orderStatusCounts] !== undefined) {
      orderStatusCounts[status as keyof typeof orderStatusCounts] =
        (orderStatusCounts[status as keyof typeof orderStatusCounts] || 0) + 1
    }
  })

  const statusLabels = [
    "Pending",
    "Confirmed",
    "Shipped",
    "Delivered",
    "Cancelled",
  ]
  const statusData = [
    orderStatusCounts.pending,
    orderStatusCounts.confirmed,
    orderStatusCounts.shipped,
    orderStatusCounts.delivered,
    orderStatusCounts.cancelled,
  ]

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Admin Sidebar - already rendered by AdminDashboardShell, but we include the header */}
        <div>
          <h1 className="text-3xl font-semibold text-[#14301F]">Hello, Admin.</h1>
          <p className="mt-4 text-sm leading-relaxed text-[#14301F]/70">
            Platform-wide statistics and monthly trends.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(orderStatusCounts).map(([key, value]) => (
            <div
              key={key}
              className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4"
            >
              <div className="text-2xl font-semibold text-[#14301F]">{formatNum(value)}</div>
              <div className="mt-1 text-xs font-medium text-[#14301F]/70 uppercase tracking-wider">
                {key}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 grid gap-6">
          <section className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
            <h2 className="text-lg font-semibold text-[#14301F] mb-4">Order Activity</h2>
            {ordersLoading && (
              <div className="h-24 bg-[#14301F]/10 rounded flex items-center justify-center text-sm text-[#14301F]/70">
                Loading...
              </div>
            )}
            {ordersError && (
              <div className="h-24 bg-[#14301F]/10 rounded flex items-center justify-center text-sm text-red-600">
                Error loading order data
              </div>
            )}
            {!ordersLoading && !ordersError && (
              <div>
                <canvas
                  id="orderActivityChart"
                  className="w-full h-40 rounded-lg"
                  style={{
                    background: "white",
                  }}
                />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
            <h2 className="text-lg font-semibold text-[#14301F] mb-4">Monthly Listing Trends</h2>
            {overview.monthlyListings.length === 0 ? (
              <p className="mt-4 text-sm text-[#14301F]/70">No listing activity yet.</p>
            ) : (
              <table className="mt-4 w-full text-left text-sm">
                <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                  <tr>
                    <th className="px-2 py-2">Month</th>
                    <th className="px-2 py-2">Listings</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.monthlyListings.map((item) => (
                    <tr key={item.month} className="border-t border-[#14301F]/10">
                      <td className="px-2 py-2 text-[#14301F]/80">{item.month}</td>
                      <td className="px-2 py-2 text-[#14301F]/80">{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
            <h2 className="text-lg font-semibold text-[#14301F] mb-4">Monthly Order Trends</h2>
            {overview.monthlyOrders.length === 0 ? (
              <p className="mt-4 text-sm text-[#14301F]/70">No order activity yet.</p>
            ) : (
              <table className="mt-4 w-full text-left text-sm">
                <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                  <tr>
                    <th className="px-2 py-2">Month</th>
                    <th className="px-2 py-2">Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.monthlyOrders.map((item) => (
                    <tr key={item.month} className="border-t border-[#14301F]/10">
                      <td className="px-2 py-2 text-[#14301F]/80">{item.month}</td>
                      <td className="px-2 py-2 text-[#14301F]/80">{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}