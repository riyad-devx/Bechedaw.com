"use client"

import { useEffect, useState } from "react"

import { AdminTableSkeleton } from "@/components/admin/admin-ui-kit"
import { AdminEmptyState } from "@/components/admin/admin-ui"
import { fetchAdminTransactions, type AdminTransaction } from "@/lib/admin-api"

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      try {
        const data = await fetchAdminTransactions()
        if (!cancelled) {
          setTransactions(data)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load transactions")
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#14301F]">Manage Transactions</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#14301F]/70">
          Monitor platform-wide revenue and payment transactions.
        </p>
      </div>

      {isLoading ? (
        <AdminTableSkeleton rows={6} columns={7} />
      ) : error ? (
        <div className="p-8">
          <p role="alert" className="text-sm text-[#8A2F1F]">{error}</p>
        </div>
      ) : transactions.length === 0 ? (
        <AdminEmptyState title="No transactions found" description="Transactions will appear here after payments are recorded." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction._id} className="border-b border-[#14301F]/10">
                  <td className="px-4 py-3 font-mono text-xs text-[#14301F]/80">{transaction.transactionId}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#14301F]/80">{transaction.orderId}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.buyerName ?? "—"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.sellerName ?? "—"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.amount.toLocaleString("en-US")}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.method}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{transaction.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
