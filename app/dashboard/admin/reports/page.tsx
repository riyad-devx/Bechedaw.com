"use client"

import { useEffect, useState } from "react"

import {
  AdminEmptyState,
  AdminMetric,
  AdminNotice,
  AdminPageHeader,
  formatAdminMoney,
} from "@/components/admin/admin-ui"
import { fetchAdminOverview, type AdminOverview } from "@/lib/admin-api"

function TrendSection({
  title,
  label,
  rows,
  formatter,
}: {
  title: string
  label: string
  rows: Array<{ month: string; count: number }>
  formatter?: (value: number) => string
}) {
  const max = Math.max(...rows.map((row) => row.count), 0)

  return (
    <section className="rounded-2xl border border-[#14301F]/10 bg-white/65 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#14301F]/10 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#14301F]">{title}</h2>
          <p className="mt-1 text-xs text-[#14301F]/60">Monthly totals returned by the admin database aggregation.</p>
        </div>
        <span className="text-xs text-[#14301F]/55">{label}</span>
      </div>
      {rows.length === 0 ? (
        <div className="pt-4"><AdminEmptyState title={`No ${label.toLowerCase()} activity`} description="There are no monthly records available yet." /></div>
      ) : (
        <div className="mt-5 space-y-4">
          {rows.map((row) => {
            const width = max > 0 ? Math.max((row.count / max) * 100, row.count > 0 ? 2 : 0) : 0
            const date = new Date(row.month)
            const monthLabel = Number.isNaN(date.getTime())
              ? row.month
              : new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date)
            return (
              <div key={`${row.month}-${row.count}`} className="grid grid-cols-[5.5rem_minmax(0,1fr)_5rem] items-center gap-3 text-sm">
                <span className="text-xs text-[#14301F]/70">{monthLabel}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#14301F]/8" role="img" aria-label={`${monthLabel}: ${row.count} ${label.toLowerCase()}`}>
                  <div className="h-full rounded-full bg-[#55705A]" style={{ width: `${width}%` }} />
                </div>
                <span className="text-right font-medium tabular-nums text-[#14301F]">
                  {formatter ? formatter(row.count) : row.count}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default function AdminReportsPage() {
  const [report, setReport] = useState<AdminOverview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setIsLoading(true)
      try {
        const data = await fetchAdminOverview()
        if (!cancelled) {
          setReport(data)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load platform reports.")
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [])

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Reports" description="Platform summaries and monthly activity drawn from the admin database aggregations." />
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}
      {isLoading ? (
        <div role="status" className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-8 text-sm text-[#14301F]/70">Loading platform reports…</div>
      ) : report ? (
        <>
          <section className="grid gap-5 border-y border-[#14301F]/10 py-5 sm:grid-cols-2 xl:grid-cols-5">
            <AdminMetric label="Users" value={report.totalUsers} />
            <AdminMetric label="Sellers" value={report.totalSellers} />
            <AdminMetric label="Listings" value={report.totalListings} />
            <AdminMetric label="Orders" value={report.totalOrders} detail="All order records" />
            <AdminMetric label="Paid revenue" value={formatAdminMoney(report.totalRevenue)} detail="Sum of payments marked paid" />
          </section>
          <div className="grid gap-5 xl:grid-cols-2">
            <TrendSection title="Listing activity" label="Listings" rows={report.monthlyListings ?? []} />
            <TrendSection title="Order activity" label="Orders" rows={report.monthlyOrders ?? []} />
          </div>
          <TrendSection
            title="Monthly revenue"
            label="Revenue"
            rows={(report.monthlyRevenue ?? []).map((row) => ({ month: row.month, count: row.revenue }))}
            formatter={formatAdminMoney}
          />
          <div className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-2xl border border-[#14301F]/10 bg-white/65 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[#14301F]">Popular Categories</h2>
              {(report.popularCategories ?? []).length === 0 ? (
                <p className="mt-3 text-sm text-[#14301F]/65">No category activity yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-[#14301F]/10 text-sm">
                  {(report.popularCategories ?? []).map((row) => (
                    <li key={row.categoryId} className="flex items-center justify-between py-2">
                      <span className="text-[#14301F]/80">{row.name}</span>
                      <span className="font-semibold tabular-nums text-[#14301F]">{row.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="rounded-2xl border border-[#14301F]/10 bg-white/65 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[#14301F]">Seller Approval Trends</h2>
              {(report.sellerApprovalTrends ?? []).length === 0 ? (
                <p className="mt-3 text-sm text-[#14301F]/65">No seller application trends yet.</p>
              ) : (
                <table className="mt-4 w-full text-left text-sm">
                  <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                    <tr>
                      <th className="px-2 py-2">Month</th>
                      <th className="px-2 py-2">Status</th>
                      <th className="px-2 py-2 text-right">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(report.sellerApprovalTrends ?? []).map((row) => (
                      <tr key={`${row.month}-${row.status}`} className="border-t border-[#14301F]/10">
                        <td className="px-2 py-2 text-[#14301F]/80">{row.month}</td>
                        <td className="px-2 py-2 capitalize text-[#14301F]/80">{row.status}</td>
                        <td className="px-2 py-2 text-right font-semibold text-[#14301F]">{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
          <p className="text-xs leading-5 text-[#14301F]/55">All statistics and charts are computed by backend MongoDB aggregation pipelines.</p>
        </>
      ) : (
        <AdminEmptyState title="No report data available" description="The reporting endpoint returned no summary. Try again after confirming the admin API is available." />
      )}
    </div>
  )
}
