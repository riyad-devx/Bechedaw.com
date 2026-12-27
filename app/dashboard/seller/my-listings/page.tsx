"use client"

import { useEffect, useState } from "react"

import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  Listing,
  extractList,
  formatPrice,
  formatDate,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

export default function SellerMyListingsPage() {
  const user = useSessionUser()
  const userId = user?.id

  const [listings, setListings] = useState<Listing[]>([])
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
        const result = await apiFetch<unknown>("/api/listing", {
          query: { sellerId: userId },
        })
        if (cancelled) return
        setListings(extractList<Listing>(result, "listings"))
        setError(null)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your listings."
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
        Please log in to view your listings.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#14301F]">My Listings</h1>
        <p className="text-sm text-[#14301F]/70">
          Your active and pending listings.
        </p>
      </div>

      {listings.length === 0
        ? (
          <div className="p-8 text-center text-[#14301F]/70">
            <p>No listings yet. <a href="/dashboard/seller/create-listing" className="font-medium text-[#1F4630]">Create your first listing</a>.</p>
          </div>
        )
        : (
          <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((listing) => (
                  <tr
                    key={listing._id ?? listing.id ?? listing.title ?? "listing"}
                    className="border-b border-[#14301F]/10"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#14301F]">{listing.title ?? "Untitled"}</div>
                      {listing.description && (
                        <div className="text-xs text-[#14301F]/60 mt-1">
                          {listing.description.substring(0, 60)}...
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {formatPrice(listing.price)}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {listing.status ?? "pending"}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {listing.views ?? 0}
                    </td>
                    <td className="px-4 py-3 text-[#14301F]/80">
                      {formatDate(listing.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-2">
                        <a
                          href={`/dashboard/seller/edit-listing/${listing._id ?? listing.id}`}
                          className={cn(
                            "inline-flex items-center rounded-md border border-[#1F4630] px-3 text-xs font-medium text-[#1F4630] hover:text-white hover:bg-[#1F4630] transition-colors"
                          )}
                        >
                          Edit
                        </a>
                        <button
                          onClick={() => handleDelete(listing._id ?? listing.id)}
                          className={cn(
                            "inline-flex items-center rounded-md border border-red-500 px-3 text-xs font-medium text-red-500 hover:text-white hover:bg-red-500 transition-colors"
                          )}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      {listings.length > 0 && (
        <div className="mt-4 text-sm text-[#14301F]/70">
          <p>Total: {listings.length} listings</p>
        </div>
      )}
    </div>
  )
}

async function handleDelete(listingId: string | undefined) {
  if (!listingId) return

  if (
    !window.confirm(
      "Are you sure you want to delete this listing? Orders linked to this listing will be preserved."
    )
  ) {
    return
  }

  try {
    await apiFetch(`/api/listing/${listingId}`, { method: "DELETE" })
    window.location.reload()
  } catch (err) {
    window.alert(
      err instanceof Error ? err.message : "Failed to delete listing."
    )
  }
}