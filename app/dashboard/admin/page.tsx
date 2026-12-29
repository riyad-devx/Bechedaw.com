"use client"

import { useEffect, useState } from "react"

import {
  Banknote,
  ClipboardList,
  Clock,
  Package,
  Users,
} from "lucide-react"

import { AdminNotice, AdminPageHeader, formatAdminMoney } from "@/components/admin/admin-ui"
import { fetchAdminOverview, type AdminOverview } from "@/lib/admin-api"

function DistributionBars({
  title,
  items,
  emptyText,
}: {
  title: string
  items: Array<{ label: string; count: number }>
  emptyText: string
}) {
  const max = Math.max(1, ...items.map((item) => item.count))
  return (
    <section className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-5 shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)]">
      <h2 className="text-lg font-semibold text-[#14301F]">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-[#14301F]/70">{emptyText}</p>
      ) : (
        <div className="mt-5 space-y-3">
          {items.map(({ label, count }) => (
            <div
              key={label}
              className="grid grid-cols-[120px_1fr_48px] items-center gap-3"
              title={`${label}: ${count}`}
            >
              <span className="truncate text-sm capitalize text-[#14301F]/80">{label}</span>
              <div className="h-3 overflow-hidden rounded-full bg-[#14301F]/5">
                <div
                  className="h-full rounded-full bg-[#31573F]"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </div>
              <span className="text-right text-sm font-semibold text-[#14301F]">{count}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#14301F]/10" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl border border-[#14301F]/10 bg-white/60" />
          ))}
        </div>
      </div>
    )
  }

  if (error || !overview) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Overview" description="Platform-wide statistics and monthly trends." />
        <AdminNotice tone="error">{error ?? "Failed to load overview"}</AdminNotice>
      </div>
    )
  }

  const stats = [
    { label: "Total Users", value: typeof overview?.totalUsers === 'number' ? overview.totalUsers : 0, icon: Users },
    { label: "Total Sellers", value: typeof overview?.totalSellers === 'number' ? overview.totalSellers : 0, icon: Users },
    { label: "Total Listings", value: typeof overview?.totalListings === 'number' ? overview.totalListings : 0, icon: Package },
    { label: "Total Orders", value: typeof overview?.totalOrders === 'number' ? overview.totalOrders : 0, icon: ClipboardList },
    { label: "Total Revenue", value: typeof overview?.totalRevenue === 'number' ? formatAdminMoney(overview.totalRevenue) : '0', icon: Banknote },
    { label: "Pending Applications", value: typeof overview?.pendingSellerApplications === 'number' ? overview.pendingSellerApplications : 0, icon: Clock },
  ]

  const orderStatusItems = (overview.orderStatusDistribution ?? []).map((row) => ({
    label: row.status,
    count: row.count,
  }))
  const listingStatusItems = (overview.listingStatusDistribution ?? []).map((row) => ({
    label: row.status,
    count: row.count,
  }))
  const popularCategoryItems = (overview.popularCategories ?? []).map((row) => ({
    label: row.name,
    count: row.count,
  }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-[#14301F]">Hello, Admin.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#14301F]/70">
          Platform-wide statistics and trends computed via MongoDB aggregation pipelines.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <section
            key={label}
            className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-5 shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#14301F]/65">{label}</p>
              <span className="grid size-10 place-items-center rounded-xl bg-[#E9EFDF] text-[#31573F]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#14301F]">{value !== null && value !== undefined ? value : '—'}</p>
          </section>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DistributionBars
          title="Order Status Distribution"
          items={orderStatusItems.length > 0 ? orderStatusItems : []}
          emptyText="No orders yet."
        />
        <DistributionBars
          title="Listing Status Distribution"
          items={listingStatusItems.length > 0 ? listingStatusItems : []}
          emptyText="No listings yet."
        />
      </div>

      <DistributionBars
        title="Popular Categories"
        items={popularCategoryItems.length > 0 ? popularCategoryItems : []}
        emptyText="No category activity yet."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-5 shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)]">
          <h2 className="text-lg font-semibold text-[#14301F]">Monthly Listing Trends</h2>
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

          {overview.monthlyListings.length === 0 && (
            <p className="mt-2 text-xs text-[#14301F]/65">No listings have been created yet.</p>
          )}
        </section>

        <section className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-5 shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)]">
          <h2 className="text-lg font-semibold text-[#14301F]">Monthly Order Trends</h2>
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

          {overview.monthlyOrders.length === 0 && (
            <p className="mt-2 text-xs text-[#14301F]/65">No orders have been placed yet.</p>
          )}
        </section>
      </div>
    </div>
  )
}