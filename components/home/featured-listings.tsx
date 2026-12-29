"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, BadgeCheck, MapPin, Package } from "lucide-react"

import { apiFetch, extractList, getImageUrls, type Category, type Listing } from "@/lib/server-api"

type FeaturedListingsProps = {
  categories: Category[]
}

function ListingImage({ image, alt }: { image?: string; alt: string }) {
  if (!image) return null
  return (
    <Image
      src={image}
      alt={alt}
      fill
      unoptimized
      sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
    />
  )
}

type FeaturedListingCardProps = {
  listing: Listing
  categoryName?: string
}

function FeaturedListingCard({ listing, categoryName }: FeaturedListingCardProps) {
  const id = listing._id ?? listing.id
  const image = getImageUrls(listing.images)[0]
  const conditionLabel = listing.condition ? listing.condition.replace(/-/g, " ") : null
  const price =
    typeof listing.price === "number" ? `৳${listing.price.toLocaleString("en-US")}` : "—"

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-[#14301F]/10 bg-white shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-[#31573F]/35 hover:shadow-[0_26px_54px_-30px_rgba(20,48,31,0.5)]"
    >
      <div className="relative group aspect-[4/3] overflow-hidden bg-[#E9EDB9]">
        {image ? (
          <ListingImage image={image} alt={listing.title || "Marketplace listing"} />
        ) : (
          <div className="grid h-full w-full place-items-center text-[#14301F]/40">
            <Package aria-hidden="true" className="size-12" strokeWidth={1.3} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-3.5 top-3.5 flex items-start justify-between gap-2">
          {conditionLabel && (
            <span className="rounded-full bg-[#14301F]/85 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#F7F3EA] capitalize backdrop-blur-sm">
              {conditionLabel}
            </span>
          )}
          {categoryName && (
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#14301F] shadow-sm backdrop-blur-sm">
              {categoryName}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {listing.location && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55745D]">
            <MapPin aria-hidden="true" className="size-3.5" />
            {listing.location}
          </p>
        )}
        <h3 className="mt-2.5 line-clamp-2 text-lg font-semibold leading-snug text-[#14301F] sm:text-[1.2rem]">
          {listing.title || "Marketplace listing"}
        </h3>
        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#14301F]/65">
          {listing.description?.trim() || "No description provided."}
        </p>
        {listing.sellerName && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#14301F]/55">
            <BadgeCheck aria-hidden="true" className="size-3.5 text-[#31573F]" />
            {listing.sellerName}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#14301F]/10 pt-4 sm:mt-5 sm:pt-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#55745D] uppercase">
              Price
            </p>
            <p className="mt-0.5 text-xl font-semibold tracking-tight text-[#1F4630]">{price}</p>
          </div>
          {id && (
            <Link
              href={`/listing/${id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14301F] px-4 py-2.5 text-xs font-semibold text-[#F7F3EA] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1F4630] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4630]"
            >
              View details
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

function FeaturedSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-[1.75rem] border border-[#14301F]/10 bg-white shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)]"
        >
          <div className="aspect-[4/3] animate-pulse bg-[#E9EFDF]" />
          <div className="space-y-3 p-5 sm:p-6">
            <div className="h-3 w-24 animate-pulse rounded-full bg-[#14301F]/10" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-[#14301F]/10" />
            <div className="h-4 w-full animate-pulse rounded bg-[#14301F]/10" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#14301F]/10" />
            <div className="mt-auto flex items-center justify-between border-t border-[#14301F]/10 pt-4">
              <div className="h-7 w-20 animate-pulse rounded bg-[#14301F]/10" />
              <div className="h-9 w-28 animate-pulse rounded-full bg-[#14301F]/10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function FeaturedListings({ categories }: FeaturedListingsProps) {
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fallbackLoaded, setFallbackLoaded] = useState(false)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setFallbackLoaded(false)

    // Try fetching featured listings first
    try {
      const result = await apiFetch<unknown>("/api/listing", {
        includeAuth: false,
        query: { featured: true, limit: 6 },
      })
      const fetched = extractList<Listing>(result, "listings")
      if (fetched.length > 0) {
        setListings(fetched.slice(0, 6))
        setFallbackLoaded(true)
        return
      }
    } catch (err) {
      // Fall through to fallback if featured fetch fails
      console.log("Featured fetch error or empty, falling back:", err instanceof Error ? err.message : err)
    }

    // Fallback: fetch approved active listings if no featured listings found
    if (!fallbackLoaded) {
      try {
        const result = await apiFetch<unknown>("/api/listing", {
          includeAuth: false,
          query: { status: 'approved', limit: 6 },
        })
        const fetched = extractList<Listing>(result, "listings")
        if (fetched.length > 0) {
          setListings(fetched.slice(0, 6))
          setFallbackLoaded(true)
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load featured listings. Please try again."
        )
      }
    }

    setIsLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const categoryNameById = new Map<string, string>()
  for (const category of categories) {
    const id = category._id ?? category.id
    if (id && typeof category.name === "string") {
      categoryNameById.set(id, category.name)
    }
  }

  return (
    <section className="bg-[#FBF8F1] px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="featured-title">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#55745D]">Picked from approved listings</p>
            <h2 id="featured-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">Featured finds</h2>
          </div>
          <Link href="/browse" className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/15 px-4 py-2 text-sm font-semibold text-[#14301F] hover:bg-white">
            View All Listings <ArrowRight className="size-4" />
          </Link>
        </div>

        {error ? (
          <div role="alert" className="mt-8 rounded-2xl border border-[#8A2F1F]/15 bg-white p-5 text-sm text-[#8A2F1F]">
            {error}
            <button
              type="button"
              onClick={() => void load()}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#14301F] px-4 py-2 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630]"
            >
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <div className="mt-8">
            <FeaturedSkeleton />
          </div>
        ) : listings.length === 0 ? (
          fallbackLoaded
            ? <div className="mt-8 rounded-2xl border border-dashed border-[#14301F]/20 bg-white p-8 text-sm text-[#14301F]/70">
                No featured listings available, but approved listings are available.
              </div>
            : <div className="mt-8 rounded-2xl border border-dashed border-[#14301F]/20 bg-white p-8 text-sm text-[#14301F]/70">
                No approved featured listings are available yet.
              </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <FeaturedListingCard
                key={listing._id ?? listing.id ?? listing.title}
                listing={listing}
                categoryName={listing.categoryId ? categoryNameById.get(listing.categoryId) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
