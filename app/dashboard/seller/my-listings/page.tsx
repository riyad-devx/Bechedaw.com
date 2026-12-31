"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"

import { useToast } from "@/components/ui/toast"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  extractList,
  formatDate,
  formatPrice,
  getListingId,
  getImageUrls,
  type Listing,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

function statusBadgeClass(status?: string | null) {
  const value = status ?? "pending"
  if (value === "approved" || value === "active") return "bg-[#1F4630] text-[#F7F3EA]"
  if (value === "rejected") return "bg-[#8A2F1F]/12 text-[#8A2F1F]"
  if (value === "sold") return "bg-[#14301F]/10 text-[#14301F]"
  return "bg-[#D9E5C6] text-[#14301F]"
}

export default function SellerMyListingsPage() {
  const { addToast } = useToast()
  const user = useSessionUser()
  const userId = user?.id

  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!userId) {
      setIsLoading(false)
      return
    }
    setError(null)
    try {
      const result = await apiFetch<unknown>("/listing", {
        query: { mine: true, limit: 50 },
      })
      setListings(extractList<Listing>(result, "listings"))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "We couldn't load your listings."
      )
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    setIsLoading(true)
    void load()
  }, [load])

  async function handleDelete(listingId: string) {
    if (
      !window.confirm(
        "Are you sure you want to delete this listing? Listings with linked orders cannot be deleted."
      )
    ) {
      return
    }
    setDeletingId(listingId)
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/listing/${encodeURIComponent(listingId)}`, {
        method: "DELETE",
      })
      setNotice("Listing deleted.")
      addToast({
        title: "Listing deleted",
        description: "Your listing has been deleted successfully.",
        type: "success",
      })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete listing."
      setError(message)
      addToast({
        title: "Could not delete listing",
        description: message,
        type: "error",
      })
    } finally {
      setDeletingId(null)
    }
  }

  if (!userId) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">
        Please log in to view your listings.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-[#14301F]">My Listings</h1>
          <p className="mt-1 text-sm text-[#14301F]/70">
            Manage your approved, pending, rejected, and sold listings.
          </p>
        </div>
        <Link
          href="/dashboard/seller/create-listing"
          className="rounded-full bg-[#14301F] px-4 py-2 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
        >
          Create Listing
        </Link>
      </div>

      {notice ? (
        <p role="status" className="rounded-xl border border-[#1F4630]/20 bg-[#E9EFDF] p-3.5 text-sm text-[#14301F]">
          {notice}
        </p>
      ) : null}
      {error ? (
        <div role="alert" className="rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-3.5 text-sm text-[#8A2F1F]">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true)
              void load()
            }}
            className="mt-3 rounded-full bg-[#14301F] px-4 py-1.5 text-xs font-semibold text-[#F7F3EA]"
          >
            Try again
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="p-8 text-sm text-[#14301F]/70">Loading your listings…</div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#14301F]/20 bg-white/70 p-8 text-center text-sm text-[#14301F]/70">
          No listings yet.{" "}
          <Link href="/dashboard/seller/create-listing" className="font-semibold text-[#1F4630] underline">
            Create your first listing
          </Link>
          .
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/70">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Listing</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => {
                const listingId = getListingId(listing)
                const thumbnail = getImageUrls(listing.images)[0]
                return (
                  <tr
                    key={listingId ?? listing.title ?? "listing"}
                    className="border-b border-[#14301F]/10 last:border-b-0"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#E9EFDF] text-xs text-[#14301F]/50">
                          {thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={thumbnail} alt="" className="size-full object-cover" />
                          ) : (
                            "No img"
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-[#14301F]">
                            {listing.title ?? "Untitled"}
                          </div>
                          {listing.description ? (
                            <div className="mt-0.5 line-clamp-1 text-xs text-[#14301F]/60">
                              {listing.description}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      ৳{formatPrice(listing.price)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                          statusBadgeClass(listing.status)
                        )}
                      >
                        {listing.status ?? "pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">{listing.views ?? 0}</td>
                    <td className="px-4 py-3 text-xs text-[#14301F]/70">
                      {formatDate(listing.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        {listingId ? (
                          <>
                            <Link
                              href={`/listing/${listingId}`}
                              className="rounded-full border border-[#14301F]/15 px-3 py-1.5 text-xs font-semibold text-[#14301F] hover:bg-white"
                            >
                              View
                            </Link>
                            <Link
                              href={`/dashboard/seller/edit-listing/${listingId}`}
                              className="rounded-full border border-[#1F4630] px-3 py-1.5 text-xs font-semibold text-[#1F4630] transition hover:bg-[#1F4630] hover:text-white"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              disabled={deletingId === listingId}
                              onClick={() => void handleDelete(listingId)}
                              className="rounded-full border border-red-600/60 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                            >
                              {deletingId === listingId ? "Deleting…" : "Delete"}
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && listings.length > 0 ? (
        <p className="text-sm text-[#14301F]/70">Total: {listings.length} listings</p>
      ) : null}
    </div>
  )
}
