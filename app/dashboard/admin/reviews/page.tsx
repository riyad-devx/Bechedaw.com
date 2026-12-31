"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, X } from "lucide-react"

import {
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
  formatAdminDate,
} from "@/components/admin/admin-ui"
import { AdminButton, ConfirmDialog } from "@/components/admin/admin-ui-kit"
import { useToast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/server-api"
import { fetchAdminReviews, type AdminReview } from "@/lib/admin-api"

export default function AdminReviewsPage() {
  const { addToast } = useToast()
  const [reviews, setReviews] = useState<AdminReview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [rating, setRating] = useState("")
  const [selected, setSelected] = useState<AdminReview | null>(null)
  const [confirmRemove, setConfirmRemove] = useState<AdminReview | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      setReviews(await fetchAdminReviews())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reviews.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return reviews.filter((review) => {
      const matchesRating = !rating || String(review.rating) === rating
      const matchesSearch = !query || [review.reviewerName, review.listingTitle, review.comment, review.orderId]
        .some((value) => value?.toLowerCase().includes(query))
      return matchesRating && matchesSearch
    })
  }, [reviews, search, rating])

  async function handleRemove(review: AdminReview) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/admin/reviews/${review._id}`, { method: "DELETE" })
      setSelected(null)
      setNotice("Review removed.")
      addToast({
        title: "Review removed",
        description: "The review has been removed from the marketplace.",
        type: "success",
      })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not remove this review."
      setError(message)
      addToast({ title: "Remove failed", description: message, type: "error" })
    }
  }
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Reviews" description="Search feedback and inspect the completed-order context before removing inappropriate content." />
      {notice ? <AdminNotice tone="success">{notice}</AdminNotice> : null}
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}

      <div className="grid gap-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <label className="relative block">
          <span className="sr-only">Search reviews</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#14301F]/45" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reviewer, listing, comment, or order" className="h-11 w-full rounded-xl border border-[#14301F]/15 bg-white pr-3 pl-10 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15" />
        </label>
        <label>
          <span className="sr-only">Filter reviews by rating</span>
          <select value={rating} onChange={(event) => setRating(event.target.value)} className="h-11 w-full rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
            <option value="">All ratings</option>
            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
          </select>
        </label>
      </div>

      {isLoading ? (
        <div role="status" className="space-y-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
          <div className="h-4 w-1/3 animate-pulse rounded bg-[#14301F]/10" />
          <div className="h-16 animate-pulse rounded-xl bg-[#14301F]/10" />
        </div>
      ) : visible.length === 0 ? (
        <AdminEmptyState title={reviews.length ? "No matching reviews" : "No reviews yet"} description={reviews.length ? "Try another search phrase or rating." : "Reviews will appear here after buyers review delivered orders."} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/70">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase"><tr><th className="px-4 py-3">Reviewer</th><th className="px-4 py-3">Listing</th><th className="px-4 py-3">Rating</th><th className="px-4 py-3">Comment</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {visible.map((review) => (
                <tr key={review._id} className="border-t border-[#14301F]/10">
                  <td className="px-4 py-3 font-medium text-[#14301F]">{review.reviewerName || "Not recorded"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{review.listingTitle || "Not recorded"}</td>
                  <td className="px-4 py-3 font-medium tabular-nums text-[#14301F]">{review.rating} / 5</td>
                  <td className="max-w-sm px-4 py-3 text-[#14301F]/75"><p className="line-clamp-2">{review.comment}</p></td>
                  <td className="px-4 py-3 font-mono text-xs text-[#14301F]/70">{review.orderId}</td>
                  <td className="px-4 py-3"><div className="flex gap-2"><AdminButton variant="view" size="sm" onClick={() => setSelected(review)}>Details</AdminButton><AdminButton variant="danger" size="sm" onClick={() => setConfirmRemove(review)}>Remove</AdminButton></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#14301F]/15 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="review-detail-title" className="w-full max-w-xl rounded-t-3xl border border-[#14301F]/10 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7">
            <div className="flex items-start justify-between border-b border-[#14301F]/10 pb-4"><div><h2 id="review-detail-title" className="text-xl font-semibold text-[#14301F]">Review details</h2><p className="mt-1 text-sm text-[#14301F]/65">Submitted {formatAdminDate(selected.createdAt)}</p></div><button type="button" aria-label="Close review details" onClick={() => setSelected(null)} className="rounded-full p-2 hover:bg-[#14301F]/5"><X aria-hidden className="size-5" /></button></div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs text-[#14301F]/60">Reviewer</dt><dd className="mt-1 text-sm font-medium text-[#14301F]">{selected.reviewerName || "Not recorded"}</dd></div><div><dt className="text-xs text-[#14301F]/60">Listing</dt><dd className="mt-1 text-sm font-medium text-[#14301F]">{selected.listingTitle || "Not recorded"}</dd></div><div><dt className="text-xs text-[#14301F]/60">Rating</dt><dd className="mt-1 text-sm font-medium text-[#14301F]">{selected.rating} / 5</dd></div><div><dt className="text-xs text-[#14301F]/60">Order ID</dt><dd className="mt-1 break-all font-mono text-xs text-[#14301F]">{selected.orderId}</dd></div><div className="sm:col-span-2"><dt className="text-xs text-[#14301F]/60">Comment</dt><dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#14301F]">{selected.comment || "No comment provided."}</dd></div></dl>
          </section>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmRemove !== null}
        title="Remove review"
        message={confirmRemove ? "Remove this review from the marketplace?" : ""}
        confirmLabel="Remove"
        onCancel={() => setConfirmRemove(null)}
        onConfirm={() => {
          if (confirmRemove) void handleRemove(confirmRemove)
          setConfirmRemove(null)
        }}
      />
    </div>
  )
}
