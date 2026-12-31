"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { apiFetch, ApiError, formatPrice } from "@/lib/server-api"

interface VerifiedSessionResponse {
  sessionId: string
  transactionId?: string
  sessionStatus?: string
  paymentStatus: string
  amountTotal?: number
  currency?: string
  orderStatus?: string
  listingStatus?: string | null
  isPaid: boolean
  isVerified: boolean
  order?: {
    id: string
    status: string
    paymentStatus: string
    amount: number
    listingId?: string
    shippingAddress?: string
    createdAt?: string
  } | null
}

function CheckoutSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const { addToast } = useToast()

  const [data, setData] = useState<VerifiedSessionResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [needsAuth, setNeedsAuth] = useState(false)

  useEffect(() => {
    if (!sessionId) {
      setIsLoading(false)
      setError("No checkout session ID was provided.")
      return
    }

    let cancelled = false
    setIsLoading(true)
    setError(null)
    setNeedsAuth(false)

    async function verify() {
      try {
        const result = await apiFetch<VerifiedSessionResponse>(
          `/payment/checkout-session/${encodeURIComponent(sessionId as string)}`
        )
        if (!cancelled) {
          setData(result)
          if (result.isVerified && result.paymentStatus === "paid") {
            addToast({
              title: "Payment successful",
              description: "Your payment was verified and your order is confirmed.",
              type: "success",
            })
          } else {
            addToast({
              title: "Payment not completed",
              description:
                "Your payment has not been confirmed yet. Check My Orders shortly.",
              type: "error",
            })
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError && err.status === 401) {
            setNeedsAuth(true)
            setError("Please sign in to verify your payment and view your receipt.")
            addToast({
              title: "Sign in required",
              description: "Please sign in to verify your payment and view your receipt.",
              type: "error",
            })
          } else {
            const message =
              err instanceof Error
                ? err.message
                : "We could not verify your payment session right now."
            setError(message)
            addToast({
              title: "Payment verification failed",
              description: message,
              type: "error",
            })
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void verify()
    return () => {
      cancelled = true
    }
  }, [sessionId, addToast])

  if (isLoading) {
    return (
      <main className="min-h-[70vh] bg-white px-4 py-16">
        <div
          role="status"
          className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#14301F]/10 bg-white p-10 text-center"
        >
          <Loader2 aria-hidden="true" className="size-8 animate-spin text-[#31573F]" />
          <h1 className="mt-4 text-xl font-semibold text-[#14301F]">
            Verifying your payment…
          </h1>
          <p className="mt-2 text-sm text-[#14301F]/65">
            We are confirming your transaction directly with Stripe.
          </p>
        </div>
      </main>
    )
  }

  if (error || !data) {
    return (
      <main className="min-h-[70vh] bg-white px-4 py-16">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-3xl border border-[#8A2F1F]/20 bg-white p-8 text-center"
        >
          <AlertCircle aria-hidden="true" className="mx-auto size-10 text-[#8A2F1F]" />
          <h1 className="mt-4 text-2xl font-semibold text-[#14301F]">
            Could not verify payment
          </h1>
          <p className="mt-2 text-sm text-[#14301F]/70">{error ?? "Session unavailable."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {needsAuth ? (
              <Link
                href="/login"
                className="rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
              >
                Sign in
              </Link>
            ) : null}
            <Link
              href="/dashboard/user/orders"
              className="rounded-full border border-[#14301F]/15 px-5 py-2.5 text-sm font-semibold text-[#14301F] hover:bg-white"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const verified = data.isVerified
  const pending = !verified && data.paymentStatus !== "paid"

  return (
    <main className="min-h-[70vh] bg-white px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl rounded-3xl border border-[#14301F]/10 bg-white p-8 shadow-[0_16px_48px_-32px_rgba(20,48,31,0.45)]">
        <div className="flex flex-col items-center text-center">
          {verified ? (
            <span className="grid size-14 place-items-center rounded-full bg-[#E9EFDF] text-[#1F4630]">
              <CheckCircle2 aria-hidden="true" className="size-8" />
            </span>
          ) : (
            <span className="grid size-14 place-items-center rounded-full bg-[#F9F2E4] text-[#8A5B17]">
              <Clock aria-hidden="true" className="size-8" />
            </span>
          )}
          <h1 className="mt-4 text-3xl font-semibold text-[#14301F]">
            {verified
              ? "Payment Verified!"
              : pending
                ? "Payment Not Completed Yet"
                : "Payment Received — Updating Order"}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#14301F]/70">
            {verified
              ? "Your payment has been verified by our server and your order is now confirmed."
              : "Your transaction is not marked paid yet. Check My Orders in a moment or try checkout again if you cancelled."}
          </p>
        </div>

        <dl className="mt-8 grid gap-4 rounded-2xl bg-white p-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[#14301F]/60">Order ID</dt>
            <dd className="mt-1 break-all font-mono text-xs font-semibold text-[#14301F]">
              {data.order?.id ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[#14301F]/60">Transaction ID</dt>
            <dd className="mt-1 break-all font-mono text-xs font-semibold text-[#14301F]">
              {data.transactionId ?? data.sessionId}
            </dd>
          </div>
          <div>
            <dt className="text-[#14301F]/60">Amount</dt>
            <dd className="mt-1 text-lg font-semibold text-[#1F4630]">
              ৳{formatPrice(data.order?.amount ?? (data.amountTotal ? data.amountTotal / 100 : null))}
            </dd>
          </div>
          <div>
            <dt className="text-[#14301F]/60">Payment / Order Status</dt>
            <dd className="mt-1 font-semibold capitalize text-[#14301F]">
              {data.order?.paymentStatus ?? data.paymentStatus} · {data.order?.status ?? data.orderStatus ?? "pending"}
            </dd>
          </div>
          {data.order?.shippingAddress ? (
            <div className="sm:col-span-2">
              <dt className="text-[#14301F]/60">Shipping Address</dt>
              <dd className="mt-1 whitespace-pre-wrap text-[#14301F]">
                {data.order.shippingAddress}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {data.order?.id ? (
            <Link
              href={`/dashboard/user/orders/${encodeURIComponent(data.order.id)}`}
              className="rounded-full bg-[#14301F] px-6 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
            >
              View Order Details
            </Link>
          ) : (
            <Link
              href="/dashboard/user/orders"
              className="rounded-full bg-[#14301F] px-6 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
            >
              My Orders
            </Link>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full border border-[#14301F]/15 px-6 py-2.5 text-sm font-semibold text-[#14301F] hover:bg-white"
          >
            Print / Save Receipt
          </button>
          <Link
            href="/browse"
            className="rounded-full border border-[#14301F]/15 px-6 py-2.5 text-sm font-semibold text-[#14301F] hover:bg-white"
          >
            Continue Browsing
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[70vh] bg-white px-4 py-16 text-center text-sm text-[#14301F]/70">
          Loading payment confirmation…
        </main>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  )
}
