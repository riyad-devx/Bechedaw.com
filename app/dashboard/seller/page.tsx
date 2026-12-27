"use client"

import { useEffect, useState } from "react"

import { SellerDashboardGate } from "@/components/seller-dashboard-gate"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  ApiError,
  extractList,
  formatDate,
  formatPrice,
  getOrderBuyerLabel,
  getOrderListingTitle,
  isPaidOrder,
  isPendingShipmentOrder,
  type Listing,
  type Order,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

export default function SellerDashboardOverviewPage() {
  return (
    <SellerDashboardGate>
      <SellerOverview />
    </SellerDashboardGate>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-5">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#14301F]/60 uppercase">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold text-[#14301F]">{value}</p>
    </div>
  )
}

function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-semibold text-[#14301F]">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#14301F]/70">
        {description}
      </p>
    </div>
  )
}

function SellerOverview() {
  const user = useSessionUser()
  const userId = user?.id

  const [listings, setListings] = useState<Listing[] | null>(null)
  const [orders, setOrders] = useState<Order[] | null>(null)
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
        const [listingsResult, ordersResult] = await Promise.all([
          apiFetch<unknown>("/api/listing", {
            query: { sellerId: userId },
          }),
          apiFetch<unknown>("/api/order/seller"),
        ])
        if (cancelled) return
        setListings(extractList<Listing>(listingsResult, "listings"))
        setOrders(extractList<Order>(ordersResult, "orders"))
        setError(null)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof ApiError
            ? err.message
            : "We couldn't load your seller dashboard data."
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
        Please log in to view your seller dashboard.
      </div>
    )
  }

  const activeCount = (listings ?? []).filter(
    (listing) => listing.status === "active"
  ).length
  const pendingCount = (listings ?? []).filter(
    (listing) => listing.status === "pending"
  ).length
  const soldCount = (listings ?? []).filter(
    (listing) => listing.status === "sold"
  ).length
  const totalOrders = orders?.length ?? 0
  const revenue = (orders ?? [])
    .filter(isPaidOrder)
    .reduce((sum, order) => sum + (order.amount ?? 0), 0)
  const pendingShipments = (orders ?? []).filter(isPendingShipmentOrder).length
  const recentOrders = (orders ?? []).slice(0, 5)

  return (
    <div>
      <PageHeader
        title="Seller Dashboard"
        description="Overview of your listings, orders, and sales."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Listings" value={String((listings ?? []).length)} />
        <StatCard label="Active Listings" value={String(activeCount)} />
        <StatCard label="Pending Listings" value={String(pendingCount)} />
        <StatCard label="Sold Listings" value={String(soldCount)} />
        <StatCard label="Total Orders" value={String(totalOrders)} />
        <StatCard
          label="Sales Revenue"
          value={formatPrice(revenue)}
        />
        <StatCard
          label="Pending Shipments"
          value={String(pendingShipments)}
        />
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-[#14301F]">Recent Orders</h2>
        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-[#14301F]/70">
            No orders yet. Orders where you are the seller will appear here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                <tr>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={getOrderIdSafe(order)}
                    className="border-t border-[#14301F]/10"
                  >
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {getOrderBuyerLabel(order)}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {getOrderListingTitle(order)}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {formatPrice(order.amount)}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {order.status ?? order.paymentStatus ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <a
          href="/dashboard/seller/my-listings"
          className={cn(
            "inline-flex h-11 items-center justify-center rounded-full bg-[#14301F] px-6 text-sm font-semibold text-[#F7F3EA] transition-colors hover:bg-[#1F4630]"
          )}
        >
          My Listings
        </a>
        <a
          href="/dashboard/seller/create-listing"
          className={cn(
            "inline-flex h-11 items-center justify-center rounded-full border border-[#14301F]/20 bg-transparent px-6 text-sm font-semibold text-[#14301F] transition-colors hover:bg-[#14301F]/5"
          )}
        >
          Create Listing
        </a>
      </div>
    </div>
  )
}

function getOrderIdSafe(order: Order): string {
  return order._id ?? order.id ?? "order"
}
