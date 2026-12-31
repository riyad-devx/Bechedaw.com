"use client"

import { Suspense, useEffect, useState, type FormEvent } from "react"
import { useParams, useSearchParams } from "next/navigation"
import Link from "next/link"
import { MapPin, PackageCheck, ShieldCheck } from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { apiFetch, ApiError, formatPrice, getImageUrls, type Listing } from "@/lib/server-api"

interface ListingInfo {
  id: string
  title: string
  price: number
  images: string[]
  condition: string
  location?: string | null
  status?: string | null
}

interface UserProfileResponse {
  name?: string | null
  email?: string | null
  contactInfo?: string | null
  image?: string | null
}

function CheckoutContent() {
  const { listingId } = useParams<{ listingId: string }>()
  const searchParams = useSearchParams()
  const { addToast } = useToast()
  const initialAddress = searchParams.get("address") ?? ""

  const [listing, setListing] = useState<ListingInfo | null>(null)
  const [user, setUser] = useState<UserProfileResponse | null>(null)
  const [fullName, setFullName] = useState("")
  const [shippingAddress, setShippingAddress] = useState(initialAddress)
  const [phone, setPhone] = useState("")
  const [isLoadingListing, setIsLoadingListing] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [requiresAuth, setRequiresAuth] = useState(false)
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadUser() {
      try {
        const result = await apiFetch<UserProfileResponse>("/user/profile")
        if (cancelled) return
        setUser(result)
        setFullName((current) => current || result.name || "")
        if (result.contactInfo) {
          setPhone((current) => current || result.contactInfo || "")
        }
      } catch {
        if (!cancelled) setUser(null)
      }
    }

    void loadUser()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!listingId) {
      setIsLoadingListing(false)
      return
    }

    let cancelled = false
    setIsLoadingListing(true)
    setLoadError(null)

    async function loadListing() {
      try {
        const result = await apiFetch<{ listing?: Listing | null }>(
          `/listing/${encodeURIComponent(String(listingId))}`
        )
        if (cancelled) return

        const l = result?.listing
        if (!l) {
          setListing(null)
          setLoadError("Listing not found or no longer available.")
          return
        }

        setListing({
          id: String(l._id ?? l.id),
          title: l.title ?? "Marketplace listing",
          price: typeof l.price === "number" ? l.price : 0,
          images: getImageUrls(l.images),
          condition: l.condition ?? "used",
          location: l.location ?? null,
          status: l.status ?? null,
        })
      } catch (err) {
        if (!cancelled) {
          setListing(null)
          setLoadError(err instanceof Error ? err.message : "Could not load listing.")
        }
      } finally {
        if (!cancelled) setIsLoadingListing(false)
      }
    }

    void loadListing()
    return () => {
      cancelled = true
    }
  }, [listingId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isCheckingOut) return
    setError(null)
    setRequiresAuth(false)
    setIsCheckingOut(true)

    const trimmedName = fullName.trim()
    const trimmedAddress = shippingAddress.trim()
    const trimmedPhone = phone.trim()

    if (!trimmedName) {
      const message = "Please enter your full name."
      setError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      setIsCheckingOut(false)
      return
    }
    if (trimmedAddress.length < 5) {
      const message = "Please enter a valid shipping address (at least 5 characters)."
      setError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      setIsCheckingOut(false)
      return
    }
    if (trimmedPhone.length < 5) {
      const message = "Please enter a valid phone number."
      setError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      setIsCheckingOut(false)
      return
    }

    try {
      const result = await apiFetch<{ orderId?: string; checkoutUrl?: string }>(
        "/payment/checkout",
        {
          method: "POST",
          body: {
            listingId: String(listingId),
            shippingAddress: trimmedAddress,
            fullName: trimmedName,
            phone: trimmedPhone,
          },
        }
      )

      if (!result.checkoutUrl) {
        throw new Error("Payment session did not return a checkout link.")
      }

      window.location.assign(result.checkoutUrl)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        const message = "Please sign in to complete your purchase."
        setRequiresAuth(true)
        setError(message)
        addToast({ title: "Sign in required", description: message, type: "error" })
      } else {
        const message =
          err instanceof Error
            ? err.message
            : "Could not start checkout. Please try again."
        setError(message)
        addToast({
          title: "Checkout failed",
          description: message,
          type: "error",
        })
      }
      setIsCheckingOut(false)
    }
  }

  if (isLoadingListing) {
    return (
      <main className="min-h-[70vh] bg-white px-4 py-12 text-[#14301F] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div role="status" className="space-y-4 rounded-3xl border border-[#14301F]/10 bg-white p-8">
            <div className="h-8 w-56 animate-pulse rounded bg-[#14301F]/10" />
            <div className="h-4 w-72 animate-pulse rounded bg-[#14301F]/10" />
            <div className="h-48 w-full animate-pulse rounded-2xl bg-[#14301F]/10" />
          </div>
        </div>
      </main>
    )
  }

  if (!listingId || !listing) {
    return (
      <main className="min-h-[70vh] bg-white px-4 py-12 text-[#14301F] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <div role="alert" className="rounded-3xl border border-[#8A2F1F]/20 bg-white p-8">
            <h1 className="text-xl font-semibold text-[#14301F]">Checkout unavailable</h1>
            <p className="mt-2 text-sm text-[#8A2F1F]">
              {loadError ?? "Could not load listing details. The listing may have been removed."}
            </p>
            <Link
              href="/browse"
              className="mt-5 inline-flex rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
            >
              Browse Listings
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const isAvailable = listing.status === "approved" || listing.status === "active"

  return (
    <main className="min-h-[70vh] bg-white px-4 py-12 text-[#14301F] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-[#14301F]/65">
            <li>
              <Link href="/browse" className="hover:text-[#1F4630] hover:underline">
                Browse Listings
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/listing/${encodeURIComponent(listing.id)}`}
                className="hover:text-[#1F4630] hover:underline"
              >
                {listing.title}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#14301F]">Checkout</li>
          </ol>
        </nav>

        <section className="rounded-3xl border border-[#14301F]/10 bg-white p-6 shadow-[0_12px_36px_-28px_rgba(20,48,31,0.45)] sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#14301F]/10 pb-4">
            <h1 className="text-2xl font-semibold text-[#14301F]">Confirm Your Order</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9EFDF] px-3 py-1 text-xs font-semibold text-[#31573F]">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              Stripe Verified Checkout
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              {listing.images.length > 0 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="aspect-[4/3] w-full rounded-2xl border border-[#14301F]/10 object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-[#14301F]/10 bg-gray-100 text-[#14301F]/55">
                  <PackageCheck aria-hidden="true" className="size-16" />
                </div>
              )}

              <div className="mt-4">
                <h2 className="text-xl font-semibold text-[#14301F]">{listing.title}</h2>
                <p className="mt-1 text-sm capitalize text-[#14301F]/65">
                  Condition: {listing.condition.replace(/-/g, " ")}
                </p>
                {listing.location && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[#14301F]/70">
                    <MapPin aria-hidden="true" className="size-3.5" /> {listing.location}
                  </p>
                )}
                <div className="mt-4 rounded-2xl bg-white p-4">
                  <p className="text-xs font-semibold tracking-wide text-[#55745D] uppercase">
                    Server-verified price
                  </p>
                  <p className="mt-1 text-3xl font-semibold text-[#1F4630]">
                    ৳{formatPrice(listing.price)}
                  </p>
                </div>
              </div>
            </div>

            <div>
              {!isAvailable ? (
                <div role="alert" className="rounded-2xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-5">
                  <p className="text-sm font-medium text-[#8A2F1F]">
                    This listing is no longer available for purchase.
                  </p>
                  <Link
                    href="/browse"
                    className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
                  >
                    Browse other listings
                  </Link>
                </div>
              ) : (
                <>
                  {!user && (
                    <div className="mb-4 rounded-2xl border border-[#14301F]/15 bg-white p-4 text-sm text-[#14301F]/80">
                      Please{" "}
                      <Link href="/login" className="font-semibold text-[#1F4630] underline">
                        sign in
                      </Link>{" "}
                      before continuing to payment.
                    </div>
                  )}

                  {error ? (
                    <div role="alert" className="mb-4 rounded-2xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-4">
                      <p className="text-sm text-[#8A2F1F]">
                        {error}{" "}
                        {requiresAuth && (
                          <Link href="/login" className="font-semibold underline">
                            Sign in
                          </Link>
                        )}
                      </p>
                    </div>
                  ) : null}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {user?.email ? (
                      <div>
                        <label htmlFor="checkout-email" className="block text-sm font-medium text-[#14301F]">
                          Email
                        </label>
                        <input
                          id="checkout-email"
                          name="email"
                          type="email"
                          value={user.email}
                          readOnly
                          aria-readonly="true"
                          className="mt-1 block w-full cursor-not-allowed rounded-xl border border-[#14301F]/10 bg-white px-3.5 py-2.5 text-sm text-[#14301F]/75 outline-none"
                        />
                        <p className="mt-1 text-xs text-[#14301F]/55">
                          Automatically filled from your signed-in account and sent to Stripe Checkout.
                        </p>
                      </div>
                    ) : null}

                    <div>
                      <label htmlFor="checkout-fullname" className="block text-sm font-medium text-[#14301F]">
                        Full Name
                      </label>
                      <input
                        id="checkout-fullname"
                        name="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        maxLength={100}
                        className="mt-1 block w-full rounded-xl border border-[#14301F]/15 bg-white px-3.5 py-2.5 text-sm text-[#14301F] outline-none transition focus:border-[#31573F] focus:ring-2 focus:ring-[#31573F]/15"
                        placeholder="Your full name"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-address" className="block text-sm font-medium text-[#14301F]">
                        Shipping Address
                      </label>
                      <textarea
                        id="checkout-address"
                        name="shippingAddress"
                        rows={3}
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        required
                        minLength={5}
                        maxLength={500}
                        className="mt-1 block w-full rounded-2xl border border-[#14301F]/15 bg-white px-4 py-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
                        placeholder="House, road, area, and city"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-phone" className="block text-sm font-medium text-[#14301F]">
                        Phone Number
                      </label>
                      <input
                        id="checkout-phone"
                        name="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        maxLength={50}
                        className="mt-1 block w-full rounded-xl border border-[#14301F]/15 bg-white px-3.5 py-2.5 text-sm text-[#14301F] outline-none transition focus:border-[#31573F] focus:ring-2 focus:ring-[#31573F]/15"
                        placeholder="+8801XXXXXXXXX"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isCheckingOut}
                      className="mt-2 w-full rounded-full bg-[#1F4630] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#14301F] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isCheckingOut
                        ? "Redirecting to Stripe…"
                        : `Continue to Payment · ৳${formatPrice(listing.price)}`}
                    </button>
                    <p className="text-center text-xs text-[#14301F]/55">
                      Final amount is always fetched from MongoDB on the server.
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[70vh] bg-white px-4 py-12 text-sm text-[#14301F]/70">
          Loading checkout…
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
