"use client"

import { Suspense, useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Leaf,
  MapPin,
  Package,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  apiFetch,
  extractList,
  getImageUrls,
  type Category,
  type Listing,
} from "@/lib/server-api"

const CONDITIONS = [
  { value: "any", label: "Any condition" },
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
] as const

const SORT_OPTIONS = [
  { value: "createdAt", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "views", label: "Most popular" },
] as const

const fieldClass =
  "h-11 w-full rounded-xl border border-[#14301F]/15 bg-white px-3.5 text-sm text-[#14301F] placeholder:text-[#14301F]/40 outline-none transition focus:border-[#31573F] focus:bg-white focus:ring-2 focus:ring-[#31573F]/15"

const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#55745D]"

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[70vh] bg-white px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <BrowseSkeleton />
        </main>
      }
    >
      <BrowsePageContent />
    </Suspense>
  )
}

function parseSort(sortByParam: string | null, sortDirParam: string | null) {
  if (sortByParam === "price") {
    return {
      sortBy: "price" as const,
      sortDir: sortDirParam === "asc" ? ("asc" as const) : ("desc" as const),
    }
  }
  if (sortByParam === "views") {
    return { sortBy: "views" as const, sortDir: "desc" as const }
  }
  return { sortBy: "createdAt" as const, sortDir: "desc" as const }
}

function BrowsePageContent() {
  const searchParams = useSearchParams()
  const searchParamsString = searchParams.toString()
  const router = useRouter()
  const pathname = usePathname() ?? "/browse"

  const initialSort = parseSort(searchParams.get("sortBy"), searchParams.get("sortDir"))
  const [listings, setListings] = useState<Listing[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "")
  const [categoryId, setCategoryId] = useState(() => searchParams.get("categoryId") || "all")
  const [condition, setCondition] = useState(() => searchParams.get("condition") || "any")
  const [location, setLocation] = useState(() => searchParams.get("location") ?? "")
  const [minPrice, setMinPrice] = useState(() => searchParams.get("minPrice") ?? "")
  const [maxPrice, setMaxPrice] = useState(() => searchParams.get("maxPrice") ?? "")
  const [sortBy, setSortBy] = useState<"createdAt" | "price" | "views">(initialSort.sortBy)
  const [sortDir, setSortDir] = useState<"asc" | "desc">(initialSort.sortDir)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const [page, setPage] = useState(() => {
    const parsed = Number(searchParams.get("page") ?? "1")
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
  })
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Keep local filters in sync when the URL changes externally (for example
  // from the navbar search box navigating to /browse?search=...).
  useEffect(() => {
    const params = new URLSearchParams(searchParamsString)
    const parsedSort = parseSort(params.get("sortBy"), params.get("sortDir"))
    const parsedPage = Number(params.get("page") ?? "1")
    setSearch(params.get("search") ?? "")
    setCategoryId(params.get("categoryId") || "all")
    setCondition(params.get("condition") || "any")
    setLocation(params.get("location") ?? "")
    setMinPrice(params.get("minPrice") ?? "")
    setMaxPrice(params.get("maxPrice") ?? "")
    setSortBy(parsedSort.sortBy)
    setSortDir(parsedSort.sortDir)
    setPage(Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1)
  }, [searchParamsString])

  // Reflect active filters in the URL so searches and filters are shareable and
  // survive reloads.
  useEffect(() => {
    const params = new URLSearchParams()
    if (search.trim()) params.set("search", search.trim())
    if (categoryId && categoryId !== "all") params.set("categoryId", categoryId)
    if (condition && condition !== "any") params.set("condition", condition)
    if (location.trim()) params.set("location", location.trim())
    if (minPrice.trim()) params.set("minPrice", minPrice.trim())
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim())
    if (sortBy !== "createdAt" || sortDir !== "desc") {
      params.set("sortBy", sortBy)
      params.set("sortDir", sortDir)
    }
    if (page > 1) params.set("page", String(page))
    const next = params.toString()
    if (next !== searchParamsString) {
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false })
    }
  }, [search, categoryId, condition, location, minPrice, maxPrice, sortBy, sortDir, page, pathname, router, searchParamsString])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)

      const [listingResult, categoryResult] = await Promise.allSettled([
        apiFetch<unknown>("/listing", {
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
        apiFetch<unknown>("/category", { includeAuth: false }),
      ])

      if (cancelled) return

      if (listingResult.status === "rejected") {
        setError(
          listingResult.reason instanceof Error
            ? listingResult.reason.message
            : "We couldn't load listings. Please try again."
        )
        setListings([])
        setTotalPages(1)
        setTotalCount(0)
      } else {
        const publicListings = extractList<Listing>(listingResult.value, "listings")
        setListings(publicListings)
        const pagination =
          listingResult.value !== null && typeof listingResult.value === "object"
            ? (listingResult.value as { pagination?: { totalPages?: unknown; total?: unknown } }).pagination
            : undefined
        setTotalPages(
          typeof pagination?.totalPages === "number" && pagination.totalPages > 0
            ? pagination.totalPages
            : 1
        )
        setTotalCount(
          typeof pagination?.total === "number" && pagination.total >= 0
            ? pagination.total
            : publicListings.length
        )
      }

      // --- FIXED: Robust category extraction ---
      let fetchedCategories: Category[] = []
      if (categoryResult.status === "fulfilled") {
        const raw = categoryResult.value
        // Case 1: { categories: [...] } after apiFetch unwraps { success: true, data: { categories } }
        // Case 2: { categories: [...] } directly
        // Case 3: [...] directly (raw array)
        if (raw && typeof raw === "object") {
          const record = raw as Record<string, unknown>
          if (Array.isArray(record["categories"])) {
            // Case 1 or 2: categories key exists
            fetchedCategories = record["categories"] as Category[]
          } else if (Array.isArray(raw)) {
            // Case 3: raw is already an array of categories
            fetchedCategories = raw as Category[]
          } else {
            // Case 4: object but no matching structure, try to find categories key
            const keys = Object.keys(record)
            for (const k of keys) {
              if (k === "categories" || k === "category") {
                const val = record[k]
                if (Array.isArray(val)) {
                  fetchedCategories = val as Category[]
                  break
                }
              }
            }
          }
        } else if (Array.isArray(raw)) {
          fetchedCategories = raw as Category[]
        }
      }
      // --- END FIX ---

      setCategories(
        fetchedCategories.filter((category) => category.isActive !== false)
      )

      setIsLoading(false)
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [retryKey, search, categoryId, condition, location, minPrice, maxPrice, sortBy, sortDir, page])

  const visibleListings = listings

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
      ...Array.from(byId.entries()).map(([id, name]) => ({ id, name })),
    ]
  }, [categories])

  const categoryNames = useMemo(
    () => new Map(categoryOptions.map((entry) => [entry.id, entry.name])),
    [categoryOptions]
  )

  const sortValue =
    sortBy === "price" ? (sortDir === "asc" ? "price-asc" : "price-desc") : sortBy

  const activeFilterCount = [
    search.trim() ? 1 : 0,
    categoryId !== "all" ? 1 : 0,
    condition !== "any" ? 1 : 0,
    location.trim() ? 1 : 0,
    minPrice || maxPrice ? 1 : 0,
  ].reduce((sum, value) => sum + value, 0)

  function resetFilters() {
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
  }

  function updateSort(value: string) {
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
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => setRetryKey((key) => key + 1)} />
  }

  return (
    <main className="relative isolate min-h-[70vh] overflow-hidden bg-white text-[#14301F]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 -left-40 size-[32rem] rounded-full bg-[#E7EEDC]/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-32 size-[28rem] rounded-full bg-[#EFE7D8]/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/10 bg-[#E9EFDF] px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#14301F] uppercase">
            <Leaf aria-hidden="true" className="size-3.5 text-[#31573F]" />
            Discover something good
          </span>
          <h1 className="mt-5 [font-family:var(--font-display)] text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Browse listings
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#14301F]/70 sm:text-lg">
            Find your next favorite, already loved and ready for more. Every item
            comes from a moderating community of verified sellers.
          </p>
        </header>

        {/* Filtering panel */}
        <section
          aria-label="Filter and sort listings"
          className="mt-10 rounded-[1.75rem] border border-[#14301F]/10 bg-white/95 p-5 shadow-[0_20px_55px_-40px_rgba(20,48,31,0.55)] backdrop-blur-sm sm:p-6 lg:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14301F]/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-[#E9EFDF] text-[#31573F]">
                <SlidersHorizontal aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#14301F]">Refine your search</h2>
                <p className="text-xs text-[#14301F]/55">
                  {activeFilterCount > 0
                    ? `${activeFilterCount} active ${activeFilterCount === 1 ? "filter" : "filters"}`
                    : "Search, filter, and sort approved listings"}
                </p>
              </div>
            </div>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#14301F]/15 px-3.5 py-1.5 text-xs font-semibold text-[#14301F] transition hover:border-[#31573F]/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4630]"
              >
                <X aria-hidden="true" className="size-3.5" />
                Clear all
              </button>
            )}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <label className={labelClass} htmlFor="browse-search">
                Search
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#55745D]"
                />
                <input
                  id="browse-search"
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setPage(1)
                    setSearch(event.target.value)
                  }}
                  placeholder="Title or description…"
                  className={cn(fieldClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="browse-category">
                Category
              </label>
              <select
                id="browse-category"
                value={categoryId}
                onChange={(event) => {
                  setPage(1)
                  setCategoryId(event.target.value)
                }}
                className={fieldClass}
              >
                <option value="all">All categories</option>
                {categoryOptions
                  .filter((entry) => entry.id !== "all")
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="browse-sort">
                Sort by
              </label>
              <select
                id="browse-sort"
                value={sortValue}
                onChange={(event) => updateSort(event.target.value)}
                className={fieldClass}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <div>
              <span className={labelClass}>Condition</span>
              <div className="flex flex-wrap gap-1.5 rounded-xl bg-white p-1.5">
                {CONDITIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setPage(1)
                      setCondition(option.value)
                    }}
                    aria-pressed={condition === option.value}
                    className={cn(
                      "flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1F4630]",
                      condition === option.value
                        ? "bg-[#14301F] text-[#F7F3EA] shadow-sm"
                        : "text-[#14301F]/65 hover:bg-white hover:text-[#14301F]"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="browse-location">
                Location
              </label>
              <div className="relative">
                <MapPin
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#55745D]"
                />
                <input
                  id="browse-location"
                  type="text"
                  value={location}
                  onChange={(event) => {
                    setPage(1)
                    setLocation(event.target.value)
                  }}
                  placeholder="City or area…"
                  className={cn(fieldClass, "pl-10")}
                  aria-label="Filter by location"
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="browse-min-price">
                Min price (৳)
              </label>
              <input
                id="browse-min-price"
                type="number"
                min={0}
                value={minPrice}
                onChange={(event) => {
                  setPage(1)
                  setMinPrice(event.target.value)
                }}
                placeholder="0"
                className={fieldClass}
                aria-label="Minimum price"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="browse-max-price">
                Max price (৳)
              </label>
              <input
                id="browse-max-price"
                type="number"
                min={0}
                value={maxPrice}
                onChange={(event) => {
                  setPage(1)
                  setMaxPrice(event.target.value)
                }}
                placeholder="Any"
                className={fieldClass}
                aria-label="Maximum price"
              />
            </div>
          </div>
        </section>

        {/* Results */}
        <section aria-label="Approved listings" className="mt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#55745D] uppercase">
                Community picks
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#14301F] sm:text-3xl">
                Available listings
              </h2>
            </div>
            {!isLoading && (
              <p className="text-sm text-[#14301F]/60" aria-live="polite">
                {totalCount} {totalCount === 1 ? "listing" : "listings"}
                {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ""}
              </p>
            )}
          </div>

          {isLoading ? (
            <BrowseSkeleton />
          ) : visibleListings.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-[#14301F]/20 bg-white/80 px-6 py-16 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#E9EFDF] text-[#31573F]">
                <Package aria-hidden="true" className="size-7" strokeWidth={1.5} />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-[#14301F]">
                {activeFilterCount > 0 ? "No listings match your search" : "No approved listings yet"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#14301F]/65">
                {activeFilterCount > 0
                  ? "Try another search, adjust your price range, or clear the filters."
                  : "New listings will appear here after they're approved for the marketplace."}
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630]"
                >
                  <X aria-hidden="true" className="size-4" />
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {visibleListings.map((listing) => {
                const id = listing._id ?? listing.id
                const image = getImageUrls(listing.images)[0]
                const categoryName = listing.categoryId
                  ? categoryNames.get(listing.categoryId)
                  : undefined
                const conditionLabel = listing.condition
                  ? listing.condition.replace(/-/g, " ")
                  : null
                const price =
                  typeof listing.price === "number"
                    ? listing.price.toLocaleString("en-US")
                    : "—"

                return (
                  <article
                    key={id ?? listing.title}
                    className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-[#14301F]/10 bg-white shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-[#31573F]/30 hover:shadow-[0_26px_54px_-30px_rgba(20,48,31,0.5)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                      {image ? (
                        <img
                          src={image}
                          alt={listing.title || "Marketplace listing"}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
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
                      <h3 className="mt-2.5 line-clamp-2 text-lg leading-snug font-semibold text-[#14301F] sm:text-[1.2rem]">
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

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#14301F]/10 pt-4 sm:pt-5">
                        <div>
                          <p className="text-[10px] font-semibold tracking-[0.14em] text-[#55745D] uppercase">
                            Price
                          </p>
                          <p className="mt-0.5 text-xl font-semibold tracking-tight text-[#1F4630]">
                            ৳{price}
                          </p>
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
              })}
            </div>
          )}

          {totalPages > 1 && !isLoading && (
            <nav
              aria-label="Listing pages"
              className="mt-10 flex items-center justify-center gap-3"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#14301F] transition hover:border-[#31573F]/40 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>
              <span className="px-2 text-sm font-medium text-[#14301F]/70" aria-live="polite">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#14301F] transition hover:border-[#31573F]/40 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </nav>
          )}
        </section>
      </div>
    </main>
  )
}

function BrowseSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-[1.75rem] border border-[#14301F]/10 bg-white shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)]"
        >
          <div className="aspect-[4/3] animate-pulse bg-[#E9EFDF]" />
          <div className="space-y-3 p-5 sm:p-6">
            <div className="h-3 w-24 animate-pulse rounded-full bg-[#14301F]/10" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-[#14301F]/10" />
            <div className="h-4 w-full animate-pulse rounded bg-[#14301F]/10" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#14301F]/10" />
            <div className="flex items-center justify-between border-t border-[#14301F]/10 pt-4">
              <div className="h-7 w-20 animate-pulse rounded bg-[#14301F]/10" />
              <div className="h-9 w-28 animate-pulse rounded-full bg-[#14301F]/10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <main className="min-h-[70vh] bg-white">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div role="alert" className="rounded-[1.75rem] border border-[#8A2F1F]/20 bg-white p-10 text-center shadow-[0_20px_55px_-40px_rgba(20,48,31,0.55)]">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#8A2F1F]/10 text-[#8A2F1F]">
            <RefreshCw aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-5 text-2xl font-semibold text-[#14301F]">Listings didn&apos;t load</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#14301F]/65">
            {message}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#14301F] px-6 py-2.5 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630]"
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Try again
          </button>
        </div>
      </div>
    </main>
  )
}