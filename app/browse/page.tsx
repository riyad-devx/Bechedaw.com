"use client"

import { Suspense, useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Search, MapPin, Package, RefreshCw } from "lucide-react"

import { cn } from "@/lib/utils"
import { apiFetch, extractList, getImageUrls, type Category, type Listing } from "@/lib/server-api"

export default function BrowsePage() {
  return (
    <Suspense fallback={<main className="min-h-[70vh] bg-[#F7F3EA]" aria-busy="true" />}>
      <BrowsePageContent />
    </Suspense>
  )
}

function BrowsePageContent() {
  const searchParams = useSearchParams()
  const [listings, setListings] = useState<Listing[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState(() => searchParams.get("categoryId") || "all")
  const [condition, setCondition] = useState("any")
  const [location, setLocation] = useState("")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [sortBy, setSortBy] = useState<"createdAt" | "price" | "views">(
    "createdAt"
  )
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)

      const [
        listingResult,
        categoryResult,
      ] = await Promise.allSettled([
        apiFetch<unknown>("/api/listing", {
          includeAuth: false,
          query: {
            search,
            categoryId: categoryId === "all" ? undefined : categoryId,
            condition: condition === "any" ? undefined : condition,
            location: location || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            sortBy,
            sortDir,
            page,
            limit: 12,
          },
        }),
        apiFetch<unknown>("/api/category", { includeAuth: false }),
      ])

      if (cancelled) return

      // Handle listing errors
      if (listingResult.status === "rejected") {
        setError(
          listingResult.reason instanceof Error
            ? listingResult.reason.message
            : "We couldn't load listings. Please try again."
        )
        setListings([])
        setTotalPages(1)
      } else {
        const publicListings = extractList<Listing>(listingResult.value, "listings")
        setListings(publicListings)
        const pagination =
          listingResult.value !== null && typeof listingResult.value === "object"
            ? (listingResult.value as { pagination?: { totalPages?: unknown } }).pagination
            : undefined
        setTotalPages(
          typeof pagination?.totalPages === "number" && pagination.totalPages > 0
            ? pagination.totalPages
            : 1
        )
      }

      // Handle category errors
      if (categoryResult.status === "fulfilled") {
        setCategories(
          extractList<Category>(categoryResult.value, "categories").filter(
            (category) => category.isActive !== false
          )
        )
      } else {
        setCategories([])
      }

      setIsLoading(false)
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [retryKey, search, categoryId, condition, location, minPrice, maxPrice, sortBy, sortDir, page])

  // =====================================================
  // Derived / computed state
  // =====================================================

  const visibleListings = listings

  // Build category options
  const categoryOptions = useMemo(() => {
    const byId = new Map<string, string>()
    for (const category of categories) {
      const id = category._id ?? category.id
      if (id && typeof category.name === "string") {
        byId.set(id, category.name)
      }
    }
    return [
      { id: "all", name: "All categories" },
      ...Array.from(byId.entries()).map(([id, name]) => ({
        id,
        name,
      })),
    ]
  }, [categories])

  // =====================================================
  // UI Header
  // =====================================================

  if (isLoading) {
    return (
      <main className="min-h-[70vh] bg-[#F7F3EA]">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#55745D]">
              The community marketplace
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#14301F] sm:text-5xl">
              Browse listings
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#14301F]">
              Find useful pre-owned goods from sellers in your community.
            </p>
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl border border-[#14301F]/10 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_15rem] sm:p-4">
            <label className="relative block">
              <span className="sr-only">Search listings</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#14301F]/50"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setPage(1)
                  setSearch(event.target.value)
                }}
                placeholder="Search products, places, or sellers"
                className="h-11 w-full rounded-xl border border-[#14301F] bg-white pl-10 pr-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
              />
            </label>

            <label>
              <span className="sr-only">Filter by category</span>
              <select
                value={categoryId}
                onChange={(event) => {
                  setPage(1)
                  setCategoryId(event.target.value)
                }}
                className="h-11 w-full rounded-xl border border-[#14301F] bg-white px-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
              >
                <option value="all">All categories</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-[70vh] bg-[#F7F3EA]">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="rounded-2xl border border-[#8A2F1F]/20 bg-white p-8 text-center">
            <h2 className="text-lg font-semibold text-[#14301F]">Listings didn&apos;t load</h2>
            <p role="alert" className="mt-2 text-sm text-[#14301F]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => setRetryKey((key) => key + 1)}
              className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/20 px-4 py-2 text-sm font-medium text-white transition-hover:bg-[#1F4630] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4630]"
            >
              <RefreshCw aria-hidden="true" className="size-4" /> Retry
            </button>
          </div>
        </div>
      </main>
    )
  }

  // =====================================================
  // Filters section
  // =====================================================

  return (
    <main className="min-h-[70vh] bg-[#F7F3EA]">
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#55745D]">
            The community marketplace
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#14301F] sm:text-5xl">
            Browse listings
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#14301F]">
            Find useful pre-owned goods from sellers in your community.
          </p>
        </div>

        <div className="mt-8 grid gap-3 rounded-2xl border border-[#14301F]/10 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_15rem] sm:p-4">
          <div className="sm:col-span-2">
            <label className="relative block">
              <span className="sr-only">Search listings</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#14301F]/50"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setPage(1)
                  setSearch(event.target.value)
                }}
                placeholder="Search products, places, or sellers"
                className="h-11 w-full rounded-xl border border-[#14301F] bg-white pl-10 pr-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
              />
            </label>
          </div>

          <div className="sm:col-span-2">
            <label>
              <span className="sr-only">Filter by category</span>
              <select
                value={categoryId}
                onChange={(event) => {
                  setPage(1)
                  setCategoryId(event.target.value)
                }}
                className="h-11 w-full rounded-xl border border-[#14301F] bg-white px-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
              >
                <option value="all">All categories</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Condition filter */}
          <div className="sm:col-span-2 mb-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setPage(1); setCondition("any") }}
                className={cn(
                  "rounded-border border px-3 py-1.5 text-sm font-medium transition-colors",
                  condition === "any"
                    ? "border-[#14301F] text-[#14301F] bg-white"
                    : "border-[#14301F] text-[#14301F] bg-white hover:bg-[#F2E8D8]"
                )}
              >
                Any condition
              </button>
              <button
                type="button"
                onClick={() => { setPage(1); setCondition("new") }}
                className={cn(
                  "rounded-border border px-3 py-1.5 text-sm font-medium transition-colors",
                  condition === "new"
                    ? "border-[#14301F] text-[#14301F] bg-white"
                    : "border-[#14301F] text-[#14301F] bg-white hover:bg-[#F2E8D8]"
                )}
              >
                New
              </button>
              <button
                type="button"
                onClick={() => { setPage(1); setCondition("used") }}
                className={cn(
                  "rounded-border border px-3 py-1.5 text-sm font-medium transition-colors",
                  condition === "used"
                    ? "border-[#14301F] text-[#14301F] bg-white"
                    : "border-[#14301F] text-[#14301F] bg-white hover:bg-[#F2E8D8]"
                )}
              >
                Used
              </button>
              <button
                type="button"
                onClick={() => { setPage(1); setCondition("refurbished") }}
                className={cn(
                  "rounded-border border px-3 py-1.5 text-sm font-medium transition-colors",
                  condition === "refurbished"
                    ? "border-[#14301F] text-[#14301F] bg-white"
                    : "border-[#14301F] text-[#14301F] bg-white hover:bg-[#F2E8D8]"
                )}
              >
                Refurbished
              </button>
            </div>
          </div>

          {/* Location filter */}
          <div className="mb-4 rounded-xl border border-[#14301F]/10 bg-white p-3">
            <label className="relative block">
              <span className="sr-only">Filter by location</span>
              <MapPin
                aria-hidden="true"
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#14301F]/50"
              />
              <input
                type="text"
                value={location}
                onChange={(event) => { setPage(1); setLocation(event.target.value) }}
                placeholder="Location"
                className="w-full pl-10 pr-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20 bg-white"
                aria-label="Filter by location"
              />
            </label>
          </div>

          {/* Price range filter */}
          <div className="mb-4 grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-[#14301F]/60 uppercase tracked-wider mb-1">
                Min
              </label>
              <input
                type="number"
                value={minPrice}
                onChange={(event) => { setPage(1); setMinPrice(event.target.value) }}
                placeholder="Min price (৳)"
                className="mt-1 w-full rounded-xl border border-[#14301F] bg-white px-3 py-2 text-sm text-[#14301F] outline-none focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
                aria-label="Minimum price"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14301F]/60 uppercase tracked-wider mb-1">
                Max
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(event) => { setPage(1); setMaxPrice(event.target.value) }}
                placeholder="Max price (৳)"
                className="mt-1 w-full rounded-xl border border-[#14301F] bg-white px-3 py-2 text-sm text-[#14301F] outline-none focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
                aria-label="Maximum price"
              />
            </div>
          </div>

          {/* Sorting dropdown */}
          <div className="mb-4 rounded-xl border border-[#14301F]/10 bg-white p-3">
            <label className="block text-sm font-medium text-[#14301F]/60 uppercase tracked-wider mb-2">
              Sort by
            </label>
            <select
              value={
                sortBy === "price"
                  ? sortDir === "asc"
                    ? "price-asc"
                    : "price-desc"
                  : sortBy
              }
              onChange={(event) => {
                const value = event.target.value
                setPage(1)
                if (value === "price-asc") {
                  setSortBy("price")
                  setSortDir("asc")
                } else if (value === "price-desc") {
                  setSortBy("price")
                  setSortDir("desc")
                } else if (value === "views") {
                  setSortBy("views")
                  setSortDir("desc")
                } else {
                  setSortBy("createdAt")
                  setSortDir("desc")
                }
              }}
              className="w-full rounded-xl border border-[#14301F] bg-white px-3 py-2 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
              aria-label="Sort by"
            >
              <option value="createdAt">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="views">Most popular</option>
            </select>
          </div>

          {/* Clear All button */}
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setCategoryId("all")
                setCondition("any")
                setLocation("")
                setMinPrice("")
                setMaxPrice("")
                setSortBy("createdAt")
                setSortDir("desc")
                setPage(1)
                setRetryKey((k) => k + 1)
              }}
              className="flex-1 rounded-full border border-[#14301F]/20 px-4 py-2 text-sm font-medium text-[#14301F] hover:bg-white transition-colors"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Listings grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="rounded-2xl border border-[#14301F]/10 bg-white p-4">
                  <div className="aspect-[4/3] animate-pulse bg-[#14301F]/10" />
                  <div className="p-3">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-[#14301F]/10" />
                    <div className="h-4 w-1/3 animate-pulse rounded bg-[#14301F]/10" />
                    <div className="h-10 w-full animate-pulse rounded bg-[#14301F]/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#14301F]/20 bg-white px-6 py-14 text-center">
              <Package
                aria-hidden="true"
                className="mx-auto size-9 text-[#55745D]"
                strokeWidth={1.4}
              />
              <h2 className="mt-4 text-lg font-semibold text-[#14301F]">
                {listings.length === 0
                  ? "No approved listings yet"
                  : "No listings match your search"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#14301F]">
                {listings.length === 0
                  ? "New listings will appear here after they're approved for the marketplace."
                  : "Try another search or choose a different category."}
              </p>
              {listings.length > 0 && (search || categoryId !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    setCategoryId("all")
                    setCondition("any")
                    setLocation("")
                    setMinPrice("")
                    setMaxPrice("")
                    setSortBy("createdAt")
                    setSortDir("desc")
                    setPage(1)
                    setRetryKey((key) => key + 1)
                  }}
                  className="mt-5 rounded-full border border-[#14301F]/20 px-4 py-2 text-sm font-medium text-[#14301F] hover:bg-white"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleListings.map((listing) => (
                <div
                  key={listing._id ?? listing.id ?? listing.title}
                  className="rounded-2xl border border-[#14301F]/10 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#E9EDB9]">
                    <img
                      src={getImageUrls(listing.images)[0] || "/placeholder.jpg"}
                      alt={listing.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex min-h-16 items-start justify-between gap-3">
                      <h2 className="line-clamp-2 text-lg font-semibold leading-snug text-[#14301F]">
                        {listing.title}
                      </h2>
                      <p className="shrink-0 whitespace-nowrap text-base font-semibold text-[#14301F]">
                        ৳{listing.price}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#14301F]">
                      {listing.sellerName && (
                        <span>Seller: {listing.sellerName}</span>
                      )}
                      {listing.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin aria-hidden="true" className="size-3.5" />
                          {listing.location}
                        </span>
                      )}
                      <span className="text-[10px] font-medium text-[#D4A017] uppercase tracking-wider">
                        {listing.condition}
                      </span>
                    </div>

                    {(listing._id ?? listing.id) && (
                      <Link
                        href={`/listing/${listing._id ?? listing.id}`}
                        className="mt-4 inline-flex rounded-full bg-[#1F4630] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14301F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14301F]"
                      >
                        View details
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {totalPages > 1 && (
          <nav
            aria-label="Listing pages"
            className="mt-8 flex items-center justify-center gap-4"
          >
            <button
              type="button"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-full border border-[#14301F]/20 px-4 py-2 text-sm font-medium text-[#14301F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-[#14301F]" aria-live="polite">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="rounded-full border border-[#14301F]/20 px-4 py-2 text-sm font-medium text-[#14301F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </main>
  )
}
