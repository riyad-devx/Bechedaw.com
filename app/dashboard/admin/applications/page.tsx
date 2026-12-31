"use client"

import { useEffect, useMemo, useState } from "react"
import { X } from "lucide-react"

import {
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
  formatAdminDate,
} from "@/components/admin/admin-ui"
import { AdminButton, ConfirmDialog, AdminTableSkeleton } from "@/components/admin/admin-ui-kit"
import { useToast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/server-api"
import {
  fetchAdminUser,
  fetchSellerApplications,
  type AdminUserDetail,
  type SellerApplication,
} from "@/lib/admin-api"

type ApplicationStatus = "pending" | "approved" | "rejected" | ""

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-900",
  approved: "bg-emerald-50 text-emerald-900",
  rejected: "bg-red-50 text-red-900",
}

export default function AdminApplicationsPage() {
  const { addToast } = useToast()
  const [applications, setApplications] = useState<SellerApplication[]>([])
  const [status, setStatus] = useState<ApplicationStatus>("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [selected, setSelected] = useState<SellerApplication | null>(null)
  const [applicant, setApplicant] = useState<AdminUserDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [confirmReview, setConfirmReview] = useState<{
    application: SellerApplication
    nextStatus: "approved" | "rejected"
  } | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      setApplications(await fetchSellerApplications())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load seller applications.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const visibleApplications = useMemo(
    () => (status ? applications.filter((application) => application.status === status) : applications),
    [applications, status]
  )

  async function openDetails(application: SellerApplication) {
    setSelected(application)
    setApplicant(null)
    setDetailError(null)
    setDetailLoading(true)
    try {
      setApplicant(await fetchAdminUser(application.userId))
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Could not load applicant details.")
    } finally {
      setDetailLoading(false)
    }
  }

  async function review(application: SellerApplication, nextStatus: "approved" | "rejected") {
    setBusyId(application._id)
    setNotice(null)
    try {
      await apiFetch(`/seller-application/${application._id}/review`, {
        method: "PATCH",
        body: { status: nextStatus },
      })
      const message = `Application ${nextStatus}.`
      setNotice(message)
      addToast({
        title: nextStatus === "approved" ? "Application approved" : "Application rejected",
        description: message,
        type: "success",
      })
      if (selected?._id === application._id) {
        setSelected({ ...application, status: nextStatus, reviewedAt: new Date().toISOString() })
      }
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not review this application."
      setError(message)
      addToast({ title: "Review failed", description: message, type: "error" })
    } finally {
      setBusyId(null)
    }
  }

  const counts = {
    all: applications.length,
    pending: applications.filter((item) => item.status === "pending").length,
    approved: applications.filter((item) => item.status === "approved").length,
    rejected: applications.filter((item) => item.status === "rejected").length,
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Seller applications"
        description="Review real seller applications and their supporting details before granting marketplace access."
      />
      {notice ? <AdminNotice tone="success">{notice}</AdminNotice> : null}
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}

      <div className="flex flex-wrap gap-2" aria-label="Filter applications by status">
        {([
          ["", "All", counts.all],
          ["pending", "Pending", counts.pending],
          ["approved", "Approved", counts.approved],
          ["rejected", "Rejected", counts.rejected],
        ] as const).map(([value, label, count]) => (
          <button
            key={label}
            type="button"
            aria-pressed={status === value}
            onClick={() => setStatus(value as ApplicationStatus)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${status === value ? "border-[#14301F] bg-[#14301F] text-[#F7F3EA]" : "border-[#14301F]/15 bg-white/70 text-[#14301F] hover:bg-[#14301F]/5"}`}
          >
            {label} <span className="ml-1 tabular-nums opacity-70">{count}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <AdminTableSkeleton rows={4} columns={5} />
      ) : visibleApplications.length === 0 ? (
        <AdminEmptyState
          title={status ? `No ${status} applications` : "No seller applications yet"}
          description="Applications submitted to the platform will appear here for admin review."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/70">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Applicant ID</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Review</th>
              </tr>
            </thead>
            <tbody>
              {visibleApplications.map((application) => (
                <tr key={application._id} className="border-t border-[#14301F]/10 align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-[#14301F]">{application.businessName}</p>
                    <p className="mt-1 max-w-sm line-clamp-2 text-xs leading-5 text-[#14301F]/65">{application.businessDescription}</p>
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-[#14301F]/70">{application.userId}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-[#14301F]/75">{formatAdminDate(application.createdAt)}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[application.status] ?? "bg-[#14301F]/5 text-[#14301F]"}`}>
                      {application.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <AdminButton variant="view" size="sm" onClick={() => void openDetails(application)}>Details</AdminButton>
                      {application.status === "pending" ? (
                        <>
                          <AdminButton variant="approve" size="sm" disabled={busyId === application._id} onClick={() => void review(application, "approved")}>Approve</AdminButton>
                          <AdminButton variant="reject" size="sm" disabled={busyId === application._id} onClick={() => void review(application, "rejected")}>Reject</AdminButton>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#14301F]/15 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="application-detail-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#14301F]/10 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#14301F]/10 pb-4">
              <div>
                <h2 id="application-detail-title" className="text-xl font-semibold text-[#14301F]">Application details</h2>
                <p className="mt-1 text-sm text-[#14301F]/65">Submitted {formatAdminDate(selected.createdAt)}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close application details" className="rounded-full p-2 text-[#14301F]/70 hover:bg-[#14301F]/5"><X aria-hidden className="size-5" /></button>
            </div>
            {detailLoading ? <p role="status" className="py-6 text-sm text-[#14301F]/70">Loading applicant details…</p> : null}
            {detailError ? <AdminNotice tone="error">{detailError}</AdminNotice> : null}
            <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div><dt className="text-xs text-[#14301F]/60">Applicant</dt><dd className="mt-1 font-medium text-[#14301F]">{applicant?.name || "Name unavailable"}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Email</dt><dd className="mt-1 break-all font-medium text-[#14301F]">{applicant?.email || "Email unavailable"}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Business name</dt><dd className="mt-1 font-medium text-[#14301F]">{selected.businessName}</dd></div>
              <div><dt className="text-xs text-[#14301F]/60">Status</dt><dd className="mt-1 font-medium capitalize text-[#14301F]">{selected.status}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs text-[#14301F]/60">Business description</dt><dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#14301F]">{selected.businessDescription || "No description provided."}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs text-[#14301F]/60">Supporting document</dt><dd className="mt-1 break-words text-sm text-[#14301F]">{selected.nidOrDocument || "No document details provided."}</dd></div>
              {selected.reviewedAt ? <div><dt className="text-xs text-[#14301F]/60">Reviewed</dt><dd className="mt-1 text-sm text-[#14301F]">{formatAdminDate(selected.reviewedAt)}</dd></div> : null}
            </dl>
          </section>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmReview !== null}
        title={confirmReview?.nextStatus === "approved" ? "Approve application" : "Reject application"}
        message={
          confirmReview
            ? `${confirmReview.nextStatus === "approved" ? "Approve" : "Reject"} ${confirmReview.application.businessName}?`
            : ""
        }
        confirmLabel="Confirm"
        onCancel={() => setConfirmReview(null)}
        onConfirm={() => {
          if (confirmReview) void review(confirmReview.application, confirmReview.nextStatus)
          setConfirmReview(null)
        }}
      />
    </div>
  )
}
