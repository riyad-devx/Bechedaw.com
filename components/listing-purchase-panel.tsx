"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Heart, ShieldCheck, Truck } from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { apiFetch, extractList } from "@/lib/server-api"

type PurchasePanelProps = {
  listingId: string
  price: number
  isAvailable: boolean
}

export function ListingPurchasePanel({ listingId, price, isAvailable }: PurchasePanelProps) {
  const router = useRouter()
  const { addToast } = useToast()
  const { data: session, isPending: isSessionLoading } = authClient.useSession()
  const [shippingAddress, setShippingAddress] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [wishlisted, setWishlisted] = useState(false)
  const [wishlistBusy, setWishlistBusy] = useState(false)
  const [wishlistMessage, setWishlistMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function loadWishlist() {
      try {
        const result = await apiFetch<unknown>("/user/wishlist")
        const items = extractList<{ _id?: string; id?: string }>(result, "listings")
        if (!cancelled) {
          setWishlisted(items.some((item) => String(item._id ?? item.id) === listingId))
        }
      } catch {
        // Guest visitors simply see the default unfilled wishlist button.
      }
    }
    void loadWishlist()
    return () => {
      cancelled = true
    }
  }, [listingId])

  async function handleWishlist() {
    if (wishlistBusy) return
    setWishlistBusy(true)
    setWishlistMessage(null)
    try {
      await apiFetch("/user/wishlist", {
        method: "PATCH",
        body: { listingId, add: !wishlisted },
      })
      const added = !wishlisted
      setWishlisted((current) => !current)
      addToast({
        title: added ? "Added to wishlist" : "Removed from wishlist",
        description: added
          ? "This listing was saved to your wishlist."
          : "This listing was removed from your wishlist.",
        type: "success",
      })
    } catch (err) {
      const status = typeof err === "object" && err !== null && "status" in err
        ? Number((err as { status?: unknown }).status)
        : 0
      const message =
        status === 401
          ? "Sign in to save listings to your wishlist."
          : err instanceof Error
            ? err.message
            : "Could not update wishlist."
      setWishlistMessage(message)
      addToast({
        title: "Wishlist update failed",
        description: message,
        type: "error",
      })
    } finally {
      setWishlistBusy(false)
    }
  }

  async function handleBuyNow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || isSessionLoading) return

    // Guests must sign in before continuing to checkout.
    if (!session?.user) {
      const checkoutPath = `/checkout/${encodeURIComponent(listingId)}`
      router.push(`/login?next=${encodeURIComponent(checkoutPath)}`)
      return
    }

    setIsSubmitting(true)
    setError(null)

    const trimmedAddress = shippingAddress.trim()
    if (trimmedAddress.length < 5) {
      const message =
        "Please enter a valid shipping address (at least 5 characters)."
      setError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      setIsSubmitting(false)
      return
    }

    // Navigate to checkout page with listing ID and pre-filled shipping address
    router.push(
      `/checkout/${encodeURIComponent(listingId)}?address=${encodeURIComponent(trimmedAddress)}`
    )
    setIsSubmitting(false)
  }

  return (
    <div className="mt-6 rounded-3xl border border-[#14301F]/10 bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleWishlist}
          disabled={wishlistBusy}
          aria-pressed={wishlisted}
          className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/15 px-4 py-2 text-sm font-medium text-[#14301F] transition hover:bg-white disabled:opacity-60"
        >
          <Heart
            aria-hidden="true"
            className={wishlisted ? "size-4 fill-[#8A2F1F] text-[#8A2F1F]" : "size-4"}
          />
          {wishlisted ? "Saved to wishlist" : "Add to wishlist"}
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#55745D]">
          <ShieldCheck aria-hidden="true" className="size-4" /> Verified checkout
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#55745D]">
          <Truck aria-hidden="true" className="size-4" /> Buyer protection
        </span>
      </div>

      {wishlistMessage && (
        <p className="mt-3 text-sm text-[#8A2F1F]">
          {wishlistMessage}{" "}
          <Link href="/login" className="font-semibold underline">
            Sign in
          </Link>
        </p>
      )}

      {isAvailable ? (
        <form onSubmit={handleBuyNow} noValidate className="mt-5 border-t border-[#14301F]/10 pt-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[#14301F]/60">
            Confirm shipping details
          </h2>
          <label className="mt-3 block text-sm font-medium text-[#14301F]" htmlFor="shipping-address">
            Shipping address
          </label>
          <textarea
            id="shipping-address"
            value={shippingAddress}
            onChange={(event) => setShippingAddress(event.target.value)}
            rows={2}
            minLength={5}
            maxLength={500}
            required
            placeholder="House, road, area, city, and contact number"
            className="mt-2 w-full rounded-2xl border border-[#14301F]/15 bg-white px-4 py-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
          />
          {error && (
            <p role="alert" className="mt-3 text-sm text-[#8A2F1F]">
              {error}{" "}
              {error.includes("sign in") && (
                <Link href="/login" className="font-semibold underline">
                  Sign in
                </Link>
              )}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting || isSessionLoading}
            className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#1F4630] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#14301F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Starting secure checkout…"
              : `Buy Now · ৳${price.toLocaleString("en-US")}`}
          </button>
          <p className="mt-2 text-center text-xs text-[#14301F]/55">
            Payment is verified by the server before the order is confirmed.
          </p>
        </form>
      ) : (
        <p className="mt-5 rounded-2xl bg-white p-4 text-sm text-[#14301F]/70">
          This listing is no longer available for purchase.
        </p>
      )}
    </div>
  )
}
