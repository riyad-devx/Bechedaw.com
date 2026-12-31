"use client"

import { useEffect, useState } from "react"

import { AdminButton, ConfirmDialog, AdminTableSkeleton } from "@/components/admin/admin-ui-kit"
import { AdminEmptyState, AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { useToast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/server-api"
import {
  fetchAdminSeller,
  fetchAdminSellers,
  fetchSellerApplications,
  type AdminSeller,
  type AdminSellerDetail,
  type SellerApplication,
} from "@/lib/admin-api"

export default function AdminSellersPage() {
  const { addToast } = useToast()
  const [sellers, setSellers] = useState<AdminSeller[]>([])
  const [applications, setApplications] = useState<SellerApplication[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("")
  const [detail, setDetail] = useState<AdminSellerDetail | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [banTarget, setBanTarget] = useState<{ title: string; message: string; action: () => void | Promise<void> } | null>(null)
  const [reviewTarget, setReviewTarget] = useState<{ application: SellerApplication; status: "approved" | "rejected" } | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      const query: Record<string, string> = {}
      if (statusFilter) query.status = statusFilter
      const sellerData = await fetchAdminSellers(query)
      const applicationData = await fetchSellerApplications()
      setSellers(sellerData)
      setApplications(applicationData)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sellers")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [statusFilter])

  async function runToggleBan(seller: AdminSeller) {
    try {
      await apiFetch(`/admin/sellers/${seller._id}`, {
        method: "PATCH",
        body: { isBanned: !seller.isBanned },
      })
      addToast({
        title: seller.isBanned ? "Seller unbanned" : "Seller banned",
        description: seller.isBanned
          ? `${seller.name} can access seller features again.`
          : `${seller.name} has been banned.`,
        type: "success",
      })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update seller"
      setError(message)
      addToast({ title: "Update failed", description: message, type: "error" })
    }
  }

  async function handleView(seller: AdminSeller) {
    setDetail(null)
    setDetailError(null)
    try {
      const data = await fetchAdminSeller(seller._id)
      setDetail(data)
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Failed to load seller details")
    }
  }

  async function runReviewApplication(application: SellerApplication, status: "approved" | "rejected") {
    try {
      await apiFetch(`/seller-application/${application._id}/review`, {
        method: "PATCH",
        body: { status },
      })
      addToast({
        title: status === "approved" ? "Application approved" : "Application rejected",
        description:
          status === "approved"
            ? "The seller application has been approved."
            : "The seller application has been rejected.",
        type: "success",
      })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to review application"
      setError(message)
      addToast({ title: "Review failed", description: message, type: "error" })
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manage Sellers"
        description="List sellers, filter by status, and review seller applications."
      />
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {isLoading ? (
        <AdminTableSkeleton rows={6} columns={6} />
      ) : sellers.length === 0 ? (
        <AdminEmptyState title="No sellers found" description="Try adjusting the status filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Listings</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sellers.map((seller) => (
                <tr key={seller._id} className="border-b border-[#14301F]/10">
                  <td className="px-4 py-3 font-medium text-[#14301F]">{seller.name}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{seller.email}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{seller.sellerStatus}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{seller.listingCount}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{seller.orderCount}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <AdminButton variant="view" onClick={() => void handleView(seller)}>View</AdminButton>
                      <AdminButton
                        variant={seller.isBanned ? "success" : "danger"}
                        onClick={() =>
                          setBanTarget({
                            title: seller.isBanned ? "Unban seller" : "Ban seller",
                            message: seller.isBanned
                              ? `Unban ${seller.name}?`
                              : `Ban ${seller.name}?`,
                            action: () => void runToggleBan(seller),
                          })
                        }
                      >
                        {seller.isBanned ? "Unban" : "Ban"}
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
        <h2 className="text-lg font-semibold text-[#14301F]">Seller Applications</h2>
        {applications.length === 0 ? (
          <p className="mt-4 text-sm text-[#14301F]/70">No seller applications found.</p>
        ) : (
          <table className="mt-4 w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application._id} className="border-b border-[#14301F]/10">
                  <td className="px-4 py-3 font-medium text-[#14301F]">{application.businessName}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{application.userId}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{application.status}</td>
                  <td className="px-4 py-3">
                    {application.status === "pending" ? (
                      <div className="flex gap-2">
                        <AdminButton
                          variant="approve"
                          size="sm"
                          onClick={() =>
                            setReviewTarget({
                              application,
                              status: "approved",
                            })
                          }
                        >
                          Approve
                        </AdminButton>
                        <AdminButton
                          variant="reject"
                          size="sm"
                          onClick={() =>
                            setReviewTarget({
                              application,
                              status: "rejected",
                            })
                          }
                        >
                          Reject
                        </AdminButton>
                      </div>
                    ) : (
                      <span className="text-xs text-[#14301F]/60">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {detail && (
        <div className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
          <h2 className="text-lg font-semibold text-[#14301F]">Seller Details</h2>
          <p className="mt-1 text-sm text-[#14301F]/80">{detail.name} ({detail.email})</p>
          <p className="mt-1 text-sm text-[#14301F]/80">
            Status: {detail.sellerStatus} · Banned: {String(detail.isBanned)}
          </p>
          <h3 className="mt-4 text-base font-semibold text-[#14301F]">Listings</h3>
          {detail.listings.length === 0 ? (
            <p className="text-sm text-[#14301F]/70">No listings found.</p>
          ) : (
            <table className="mt-2 w-full text-left text-sm">
              <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                <tr>
                  <th className="px-2 py-2">Title</th>
                  <th className="px-2 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {detail.listings.map((listing) => (
                  <tr key={listing._id} className="border-t border-[#14301F]/10">
                    <td className="px-2 py-2 text-[#14301F]/80">{listing.title}</td>
                    <td className="px-2 py-2 text-[#14301F]/80">{listing.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h3 className="mt-4 text-base font-semibold text-[#14301F]">Orders</h3>
          {detail.orders.length === 0 ? (
            <p className="text-sm text-[#14301F]/70">No orders found.</p>
          ) : (
            <table className="mt-2 w-full text-left text-sm">
              <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                <tr>
                  <th className="px-2 py-2">Order</th>
                  <th className="px-2 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {detail.orders.map((order) => (
                  <tr key={order._id} className="border-t border-[#14301F]/10">
                    <td className="px-2 py-2 text-[#14301F]/80">{order._id}</td>
                    <td className="px-2 py-2 text-[#14301F]/80">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h3 className="mt-4 text-base font-semibold text-[#14301F]">Applications</h3>
          {detail.applications.length === 0 ? (
            <p className="text-sm text-[#14301F]/70">No applications found.</p>
          ) : (
            <table className="mt-2 w-full text-left text-sm">
              <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                <tr>
                  <th className="px-2 py-2">Business</th>
                  <th className="px-2 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {detail.applications.map((application) => (
                  <tr key={application._id} className="border-t border-[#14301F]/10">
                    <td className="px-2 py-2 text-[#14301F]/80">{application.businessName}</td>
                    <td className="px-2 py-2 text-[#14301F]/80">{application.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {detailError && <p role="alert" className="text-sm text-[#8A2F1F]">{detailError}</p>}

      <ConfirmDialog
        open={banTarget !== null}
        title={banTarget?.title ?? ""}
        message={banTarget?.message ?? ""}
        confirmLabel="Confirm"
        onCancel={() => setBanTarget(null)}
        onConfirm={() => {
          if (banTarget?.action) void banTarget.action()
          setBanTarget(null)
        }}
      />

      <ConfirmDialog
        open={reviewTarget !== null}
        title={reviewTarget?.status === "approved" ? "Approve application" : "Reject application"}
        message={
          reviewTarget
            ? `${reviewTarget.status === "approved" ? "Approve" : "Reject"} ${reviewTarget.application.businessName}?`
            : ""
        }
        confirmLabel="Confirm"
        onCancel={() => setReviewTarget(null)}
        onConfirm={() => {
          if (reviewTarget) void runReviewApplication(reviewTarget.application, reviewTarget.status)
          setReviewTarget(null)
        }}
      />
    </div>
  )
}
