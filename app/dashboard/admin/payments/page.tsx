"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, X } from "lucide-react"

import {
  AdminEmptyState,
  AdminMetric,
  AdminNotice,
  AdminPageHeader,
  formatAdminMoney,
} from "@/components/admin/admin-ui"
import {
  fetchAdminOverview,
  fetchAdminTransactions,
  type AdminOverview,
  type AdminTransaction,
} from "@/lib/admin-api"

export default function AdminPaymentsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([])
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<AdminTransaction | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setIsLoading(true)
      try {
        const [paymentRows, report] = await Promise.all([
          fetchAdminTransactions(),
          fetchAdminOverview(),
        ])
        if (!cancelled) {
          setTransactions(paymentRows)
          setOverview(report)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load payment data.")
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return transactions.filter((transaction) => {
      const matchesStatus = !status || transaction.status === status
      const matchesSearch = !query || [
        transaction.transactionId,
        transaction.orderId,
        transaction.buyerName,
        transaction.sellerName,
        transaction.method,
      ].some((value) => value?.toLowerCase().includes(query))
      return matchesStatus && matchesSearch
    })
  }, [transactions, search, status])

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payments"
        description="Review transaction records and the platform’s paid revenue summary from the database."
      />

      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}
      <section className="grid gap-6 border-y border-[#14301F]/10 py-5 sm:grid-cols-2">
        <AdminMetric label="Paid platform revenue" value={isLoading ? "—" : formatAdminMoney(overview?.totalRevenue ?? 0)} detail="Database aggregate of payments marked paid" />
        <AdminMetric label="Transactions returned" value={isLoading ? "—" : transactions.length} detail="Records provided by the admin transactions API" />
      </section>

      <div className="grid gap-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4 sm:grid-cols-[minmax(0,1fr)_200px]">
        <label className="relative block">
          <span className="sr-only">Search transactions</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#14301F]/45" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search transaction, order, buyer, seller" className="h-11 w-full rounded-xl border border-[#14301F]/15 bg-white pr-3 pl-10 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15" />
        </label>
        <label className="flex items-center gap-2">
          <span className="sr-only">Filter by payment status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 w-full rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
            <option value="">All payment statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </label>
      </div>

      {isLoading ? (
        <div role="status" className="space-y-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
          <div className="h-4 w-1/3 animate-pulse rounded bg-[#14301F]/10" />
          <div className="h-16 animate-pulse rounded-xl bg-[#14301F]/10" />
        </div>
      ) : visible.length === 0 ? (
        <AdminEmptyState title={transactions.length ? "No matching transactions" : "No payment transactions yet"} description={transactions.length ? "Try a different search term or payment status." : "Payment records will appear here when the database contains transactions."} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/70">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr><th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Record</th></tr>
            </thead>
            <tbody>
              {visible.map((transaction) => (
                <tr key={transaction._id} className="border-t border-[#14301F]/10">
                  <td className="px-4 py-3 font-mono text-xs text-[#14301F]">{transaction.transactionId || "Not recorded"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#14301F]/70">{transaction.orderId || "Not recorded"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.buyerName || "Not recorded"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.sellerName || "Not recorded"}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-[#14301F]">{formatAdminMoney(transaction.amount)}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.method || "Not recorded"}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#14301F]/5 px-2.5 py-1 text-xs font-medium capitalize text-[#14301F]">{transaction.status || "Unknown"}</span></td>
                  <td className="px-4 py-3"><button type="button" onClick={() => setSelected(transaction)} className="rounded-lg border border-[#14301F]/20 px-3 py-1.5 text-xs font-semibold text-[#14301F] hover:bg-[#14301F]/5">Details</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#14301F]/15 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="payment-detail-title" className="w-full max-w-xl rounded-t-3xl border border-[#14301F]/10 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7">
            <div className="flex items-start justify-between border-b border-[#14301F]/10 pb-4"><div><h2 id="payment-detail-title" className="text-xl font-semibold text-[#14301F]">Payment details</h2><p className="mt-1 text-sm text-[#14301F]/65">Transaction record from the admin API.</p></div><button type="button" aria-label="Close payment details" onClick={() => setSelected(null)} className="rounded-full p-2 hover:bg-[#14301F]/5"><X aria-hidden className="size-5" /></button></div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><dt className="text-xs text-[#14301F]/60">Transaction ID</dt><dd className="mt-1 break-all font-mono text-sm text-[#14301F]">{selected.transactionId || "Not recorded"}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Order ID</dt><dd className="mt-1 break-all font-mono text-sm text-[#14301F]">{selected.orderId || "Not recorded"}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Buyer</dt><dd className="mt-1 text-sm text-[#14301F]">{selected.buyerName || "Not recorded"}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Seller</dt><dd className="mt-1 text-sm text-[#14301F]">{selected.sellerName || "Not recorded"}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Amount</dt><dd className="mt-1 text-sm font-semibold text-[#14301F]">{formatAdminMoney(selected.amount)}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Method and status</dt><dd className="mt-1 text-sm capitalize text-[#14301F]">{selected.method || "Not recorded"} · {selected.status || "Unknown"}</dd></div>
            </dl>
          </section>
        </div>
      ) : null}
    </div>
  )
}
