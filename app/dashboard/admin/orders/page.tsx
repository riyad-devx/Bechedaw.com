"use client"

import { useEffect, useState } from "react"

import { AdminButton, ConfirmDialog, AdminTableSkeleton } from "@/components/admin/admin-ui-kit"
import { AdminEmptyState, AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { useToast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/server-api"
import {
  fetchAdminOrder,
  fetchAdminOrders,
  type AdminOrder,
} from "@/lib/admin-api"

export default function AdminOrdersPage() {
  const { addToast } = useToast()
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [paymentStatus, setPaymentStatus] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<AdminOrder | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [confirmRefund, setConfirmRefund] = useState<AdminOrder | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      const query: Record<string, string> = {}
      if (search) query.search = search
      if (status) query.status = status
      if (paymentStatus) query.paymentStatus = paymentStatus
      if (dateFrom) query.dateFrom = dateFrom
      if (dateTo) query.dateTo = dateTo
      const data = await fetchAdminOrders(query)
      setOrders(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [search, status, paymentStatus, dateFrom, dateTo])

  async function handleView(order: AdminOrder) {
    setSelectedId(order._id)
    setDetail(null)
    setDetailError(null)
    try {
      const data = await fetchAdminOrder(order._id)
      setDetail(data)
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Failed to load order details")
    }
  }

  async function handleRefund(order: AdminOrder) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/admin/orders/${encodeURIComponent(order._id)}`, {
        method: "PATCH",
        body: { status: "refunded" },
      })
      const message =
        "Order and payment records marked refunded. No gateway refund was issued."
      setNotice(message)
      addToast({ title: "Order refunded", description: message, type: "success" })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update the order"
      setError(message)
      addToast({ title: "Refund failed", description: message, type: "error" })
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Orders" description="Search orders, review payment and fulfillment status, and inspect order details." />
      {notice ? <AdminNotice tone="success">{notice}</AdminNotice> : null}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search order, buyer, or seller"
          className="h-10 w-56 rounded-xl border border-[#14301F]/15 bg-white px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any status</option>
          <option value="pending">pending</option>
          <option value="confirmed">confirmed</option>
          <option value="shipped">shipped</option>
          <option value="delivered">delivered</option>
          <option value="cancelled">cancelled</option>
          <option value="refunded">refunded</option>
        </select>
        <select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any payment status</option>
          <option value="unpaid">unpaid</option>
          <option value="paid">paid</option>
          <option value="failed">failed</option>
          <option value="refunded">refunded</option>
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(event) => setDateFrom(event.target.value)}
          className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F]"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(event) => setDateTo(event.target.value)}
          className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F]"
        />
      </div>

      {isLoading ? (
        <AdminTableSkeleton rows={6} columns={8} />
      ) : error ? (
        <AdminNotice tone="error">{error}</AdminNotice>
      ) : orders.length === 0 ? (
        <AdminEmptyState title="No orders found" description="Try adjusting your search or filters." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3">Listing</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-b border-[#14301F]/10">
                  <td className="px-4 py-3 font-mono text-xs text-[#14301F]/80">{order._id}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{order.buyerName ?? "—"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{order.sellerName ?? "—"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{order.listingTitle ?? "—"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{order.amount.toLocaleString("en-US")}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{order.status}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{order.paymentStatus}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <AdminButton variant="view" onClick={() => void handleView(order)}>View</AdminButton>
                      {order.paymentStatus === "paid" && order.status !== "refunded" && (
                        <AdminButton variant="danger" onClick={() => setConfirmRefund(order)}>Mark refunded</AdminButton>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
          <h2 className="text-lg font-semibold text-[#14301F]">Order Details</h2>
          <p className="mt-1 text-sm text-[#14301F]/80">{detail._id}</p>
          <p className="mt-1 text-sm text-[#14301F]/80">
            Buyer: {detail.buyerName ?? "—"} · Seller: {detail.sellerName ?? "—"}
          </p>
          <p className="mt-1 text-sm text-[#14301F]/80">Listing: {detail.listingTitle ?? "—"}</p>
          <p className="mt-1 text-sm text-[#14301F]/80">
            Amount: {detail.amount.toLocaleString("en-US")} · Status: {detail.status} · Payment: {detail.paymentStatus}
          </p>
        </div>
      )}

      {detailError && <p role="alert" className="text-sm text-[#8A2F1F]">{detailError}</p>}

      <ConfirmDialog
        open={confirmRefund !== null}
        title="Refund order"
        message={
          confirmRefund
            ? `Mark order ${confirmRefund._id} and its payment record as refunded? This updates records only; it does not issue a gateway refund.`
            : ""
        }
        confirmLabel="Confirm"
        onCancel={() => setConfirmRefund(null)}
        onConfirm={() => {
          if (confirmRefund) void handleRefund(confirmRefund)
          setConfirmRefund(null)
        }}
      />
    </div>
  )
}
