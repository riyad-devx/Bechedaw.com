import Link from "next/link"
import { MapPin, PackageCheck, Star } from "lucide-react"

import { getImageUrls, type Listing } from "@/lib/server-api"
import { ListingPurchasePanel } from "@/components/listing-purchase-panel"

type CategorySummary = {
  id: string
  name: string
  image?: string
}

type SellerSummary = {
  id: string
  name: string
  profileImage?: string | null
  location?: string | null
  rating?: number | null
  reviewCount?: number
}

type ListingResponse = {
  success?: boolean
  message?: string
  data?: {
    listing?: Listing
    category?: CategorySummary | null
    seller?: SellerSummary | null
    similarListings?: Listing[]
  }
}

type ListingDetailData = NonNullable<ListingResponse["data"]> & { listing: Listing }

async function loadListing(id: string): Promise<ListingDetailData | null | "error"> {
  const apiUrl = process.env.NEXT_PUBLIC_SERVER_API_URL ?? "http://localhost:5000"
  try {
    const response = await fetch(`${apiUrl}/api/listing/${encodeURIComponent(id)}`, {
      cache: "no-store",
    })
    if (response.status === 403 || response.status === 404) return null
    if (!response.ok) return "error"
    const result = (await response.json()) as ListingResponse
    if (!result.data?.listing) return null
    return { ...result.data, listing: result.data.listing }
  } catch {
    return "error"
  }
}

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await loadListing(id)

  if (data === "error") {
    return (
      <main className="mx-auto min-h-[60vh] max-w-5xl px-4 py-16 sm:px-6">
        <div role="alert" className="rounded-3xl border border-[#8A2F1F]/15 bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#14301F]">Listing could not be loaded</h1>
          <p className="mt-2 text-sm text-[#14301F]/70">The marketplace API is unavailable right now. Please try again later.</p>
        </div>
      </main>
    )
  }

  if (data === null) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-5xl px-4 py-16 sm:px-6">
        <div role="alert" className="rounded-3xl border border-[#14301F]/10 bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#14301F]">Listing unavailable</h1>
          <p className="mt-2 text-sm text-[#14301F]/70">
            This listing could not be loaded. It may have been removed or is no longer available.
          </p>
        </div>
      </main>
    )
  }

  const listing = data.listing!
  const image = getImageUrls(listing.images)[0]
  const price = typeof listing.price === "number" ? listing.price : 0
  const isAvailable = listing.status === "approved" || listing.status === "active"
  const similarListings = data.similarListings ?? []

  return (
    <main className="min-h-[70vh] bg-[#F7F3EA]">
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
        <div className="overflow-hidden rounded-3xl border border-[#14301F]/10 bg-white">
          {image ? (
            <img src={image} alt={listing.title ?? "Marketplace listing"} className="aspect-[4/3] h-full w-full object-cover" />
          ) : (
            <div className="grid aspect-[4/3] place-items-center bg-[#E9EDB9] text-[#14301F]/55">
              <PackageCheck aria-hidden="true" className="size-12" />
            </div>
          )}
        </div>
        <div className="self-center">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium capitalize text-[#55745D]">
              {listing.condition || "Pre-owned"}
            </p>
            {data.category?.name && (
              <Link
                href={`/browse?categoryId=${encodeURIComponent(data.category.id)}`}
                className="rounded-full bg-[#DDE8D7] px-3 py-1 text-xs font-semibold text-[#14301F]"
              >
                {data.category.name}
              </Link>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F] sm:text-4xl">
            {listing.title || "Marketplace listing"}
          </h1>
          <p className="mt-5 text-3xl font-semibold text-[#1F4630]">
            ৳{price ? price.toLocaleString("en-US") : "—"}
          </p>
          {listing.location && (
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-[#14301F]/70">
              <MapPin aria-hidden="true" className="size-4" />
              {listing.location}
            </p>
          )}
          <div className="mt-6 border-t border-[#14301F]/10 pt-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[#14301F]/60">Description</h2>
            <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-[#14301F]/85">
              {listing.description?.trim() || "No description provided."}
            </p>
          </div>
          {data.seller?.name && (
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[#14301F]/10 bg-white p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#14301F]/55">Listed by</p>
                <p className="mt-1 text-sm font-semibold text-[#14301F]">{data.seller.name}</p>
              </div>
              {typeof data.seller.rating === "number" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F3EA] px-3 py-1 text-xs font-medium text-[#14301F]">
                  <Star aria-hidden="true" className="size-3.5 fill-[#D4A017] text-[#D4A017]" />
                  {data.seller.rating.toFixed(1)} ({data.seller.reviewCount ?? 0})
                </span>
              )}
            </div>
          )}
          <ListingPurchasePanel listingId={String(listing._id)} price={price} isAvailable={isAvailable} />
        </div>
      </section>

      {similarListings.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight text-[#14301F]">Similar listings</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similarListings.map((similar) => {
              const similarImage = getImageUrls(similar.images)[0]
              return (
                <Link
                  key={String(similar._id)}
                  href={`/listing/${String(similar._id)}`}
                  className="overflow-hidden rounded-2xl border border-[#14301F]/10 bg-white transition hover:shadow-md"
                >
                  <div className="aspect-[4/3] bg-[#E9EDB9]">
                    {similarImage && (
                      <img src={similarImage} alt={similar.title} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="line-clamp-2 text-sm font-semibold text-[#14301F]">{similar.title}</h3>
                    <p className="mt-2 text-sm font-semibold text-[#1F4630]">
                      ৳{typeof similar.price === "number" ? similar.price.toLocaleString("en-US") : "—"}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </main>
  )
}
