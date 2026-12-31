"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Heart, MapPin, Package, Trash2 } from "lucide-react"

import LoadingShimmer from "@/components/ui/shimmer-card"
import { useToast } from "@/components/ui/toast"
import { UserDashboardGate } from "@/components/user-dashboard-gate"
import { apiFetch, extractList, formatPrice, getImageUrls, type Listing } from "@/lib/server-api"

export default function UserWishlistPage() {
  const { addToast } = useToast()
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await apiFetch<unknown>("/user/wishlist")
      setListings(extractList<Listing>(result, "listings"))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't load your wishlist. Please try again."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function handleRemove(listingId: string) {
    setRemovingId(listingId)
    setError(null)
    try {
      await apiFetch("/user/wishlist", {
        method: "PATCH",
        body: { listingId, add: false },
      })
      setListings((current) =>
        current.filter((item) => String(item._id ?? item.id) !== listingId)
      )
      addToast({
        title: "Removed from wishlist",
        description: "The listing was removed from your wishlist.",
        type: "success",
      })
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not remove this listing from your wishlist."
      setError(message)
      addToast({
        title: "Could not remove listing",
        description: message,
        type: "error",
      })
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <UserDashboardGate>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#14301F]">My Wishlist</h1>
            <p className="mt-1 text-sm text-[#14301F]/65">
              Saved approved listings you can revisit or purchase anytime.
            </p>
          </div>
          <Link
            href="/dashboard/user"
            className="rounded-full border border-[#14301F]/15 px-4 py-2 text-sm font-semibold text-[#14301F] hover:bg-white"
          >
            Back to Dashboard
          </Link>
        </div>

        {error ? (
          <div role="alert" className="rounded-2xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-4 text-sm text-[#8A2F1F]">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-busy="true">
            <LoadingShimmer className="h-64 w-full" />
            <LoadingShimmer className="h-64 w-full" />
            <LoadingShimmer className="h-64 w-full" />
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#14301F]/20 bg-white/70 p-10 text-center">
            <Heart aria-hidden="true" className="mx-auto size-8 text-[#55745D]" />
            <p className="mt-3 text-sm text-[#14301F]/70">Your wishlist is empty.</p>
            <Link
              href="/browse"
              className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => {
              const id = String(listing._id ?? listing.id ?? "")
              const image = getImageUrls(listing.images)[0]
              return (
                <article
                  key={id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#14301F]/10 bg-white"
                >
                  <div className="aspect-[4/3] bg-gray-100">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt={listing.title ?? "Saved listing"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-[#14301F]/40">
                        <Package aria-hidden="true" className="size-10" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="line-clamp-2 text-base font-semibold text-[#14301F]">
                      {listing.title ?? "Untitled listing"}
                    </h2>
                    {listing.location && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#55745D]">
                        <MapPin aria-hidden="true" className="size-3.5" />
                        {listing.location}
                      </p>
                    )}
                    <p className="mt-2 text-lg font-semibold text-[#1F4630]">
                      ৳{formatPrice(listing.price)}
                    </p>
                    <div className="mt-auto flex items-center gap-2 pt-4">
                      <Link
                        href={`/listing/${encodeURIComponent(id)}`}
                        className="flex-1 rounded-full bg-[#14301F] px-4 py-2 text-center text-xs font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
                      >
                        View Details
                      </Link>
                      <button
                        type="button"
                        disabled={removingId === id}
                        onClick={() => void handleRemove(id)}
                        aria-label={`Remove ${listing.title ?? "listing"} from wishlist`}
                        className="inline-flex size-9 items-center justify-center rounded-full border border-[#8A2F1F]/25 text-[#8A2F1F] hover:bg-[#8A2F1F]/10 disabled:opacity-50"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </UserDashboardGate>
  )
}
