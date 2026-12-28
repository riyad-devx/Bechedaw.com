"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { Heart, ShieldCheck, Truck } from "lucide-react"

import { apiFetch, extractList } from "@/lib/server-api"

type PurchasePanelProps = {
  listingId: string
  price: number
  isAvailable: boolean
}

export function ListingPurchasePanel({ listingId, price, isAvailable }: PurchasePanelProps) {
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
        const result = await apiFetch<unknown>("/api/user/wishlist")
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
      await apiFetch("/api/user/wishlist", {
        method: "PATCH",
        body: { listingId, add: !wishlisted },
      })
      setWishlisted((current) => !current)
    } catch (err) {
      const status = typeof err === "object" && err !== null && "status" in err
        ? Number((err as { status?: unknown }).status)
        : 0
      setWishlistMessage(
        status === 401
          ? "Sign in to save listings to your wishlist."
          : err instanceof Error
            ? err.message
            : "Could not update wishlist."
      )
    } finally {
      setWishlistBusy(false)
    }
  }

  async function handleBuyNow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setError(null)

    try {
      const result = await apiFetch<{ checkoutUrl?: string }>("/api/payment/checkout", {
        method: "POST",
        body: { listingId, shippingAddress: shippingAddress.trim() },
      })
      if (!result.checkoutUrl) {
        throw new Error("Payment session did not return a checkout link.")
      }
      window.location.assign(result.checkoutUrl)
    } catch (err) {
      const status = typeof err === "object" && err !== null && "status" in err
        ? Number((err as { status?: unknown }).status)
        : 0
      if (status === 401) {
        setError("Please sign in to complete your purchase.")
      } else {
        setError(err instanceof Error ? err.message : "Could not start checkout.")
      }
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mt-6 rounded-3xl border border-[#14301F]/10 bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleWishlist}
          disabled={wishlistBusy}
          aria-pressed={wishlisted}
          className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/15 px-4 py-2 text-sm font-medium text-[#14301F] transition hover:bg-[#F7F3EA] disabled:opacity-60"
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
        <form onSubmit={handleBuyNow} className="mt-5 border-t border-[#14301F]/10 pt-5">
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
            className="mt-2 w-full rounded-2xl border border-[#14301F]/15 bg-[#FBF8F1] px-4 py-3 text-sm text-[#14301F] outline-none transition focus:border-[#55745D] focus:ring-2 focus:ring-[#55745D]/20"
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
            disabled={isSubmitting}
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
        <p className="mt-5 rounded-2xl bg-[#F7F3EA] p-4 text-sm text-[#14301F]/70">
          This listing is no longer available for purchase.
        </p>
      )}
    </div>
  )
}
