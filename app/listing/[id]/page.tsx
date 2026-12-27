import { MapPin, PackageCheck } from "lucide-react"

import { getImageUrls, type Listing } from "@/lib/server-api"

type ListingResponse = {
  success?: boolean
  message?: string
  data?: { listing?: Listing }
}

async function loadListing(id: string): Promise<Listing | null | "error"> {
  const apiUrl = process.env.NEXT_PUBLIC_SERVER_API_URL ?? "http://localhost:5000"
  try {
    const response = await fetch(`${apiUrl}/api/listing/${encodeURIComponent(id)}`, {
      cache: "no-store",
    })
    if (response.status === 403 || response.status === 404) return null
    if (!response.ok) return "error"
    const result = (await response.json()) as ListingResponse
    return result.data?.listing ?? null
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
  const listing = await loadListing(id)

  if (listing === "error") {
    return (
      <main className="mx-auto min-h-[60vh] max-w-5xl px-4 py-16 sm:px-6">
        <div role="alert" className="rounded-3xl border border-[#8A2F1F]/15 bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#14301F]">Listing could not be loaded</h1>
          <p className="mt-2 text-sm text-[#14301F]/70">The marketplace API is unavailable right now. Please try again later.</p>
        </div>
      </main>
    )
  }

  if (listing === null) {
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

  const image = getImageUrls(listing.images)[0]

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
          <p className="text-sm font-medium capitalize text-[#55745D]">
            {listing.condition || "Pre-owned"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F] sm:text-4xl">
            {listing.title || "Marketplace listing"}
          </h1>
          <p className="mt-5 text-3xl font-semibold text-[#1F4630]">
            ৳{typeof listing.price === "number" ? listing.price.toLocaleString("en-US") : "—"}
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
          {listing.sellerName && (
            <p className="mt-6 text-sm text-[#14301F]/70">Listed by {listing.sellerName}</p>
          )}
        </div>
      </section>
    </main>
  )
}
