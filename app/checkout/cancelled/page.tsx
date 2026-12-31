"use client"

import { useEffect } from "react"
import Link from "next/link"
import { XCircle } from "lucide-react"

import { useToast } from "@/components/ui/toast"

export default function CheckoutCancelledPage() {
  const { addToast } = useToast()

  useEffect(() => {
    addToast({
      title: "Payment cancelled",
      description: "Your payment was not completed. No charge was made.",
      type: "error",
    })
  }, [addToast])

  return (
    <main className="min-h-[70vh] bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl rounded-3xl border border-[#14301F]/10 bg-white p-8 text-center shadow-[0_16px_48px_-32px_rgba(20,48,31,0.45)]">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#8A2F1F]/10 text-[#8A2F1F]">
          <XCircle aria-hidden="true" className="size-8" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold text-[#14301F]">
          Checkout Cancelled
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#14301F]/70">
          Your payment was not completed and your order has not been marked as paid.
          You can return to browse listings or check your orders anytime.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/browse"
            className="rounded-full bg-[#14301F] px-6 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
          >
            Browse Listings
          </Link>
          <Link
            href="/dashboard/user/orders"
            className="rounded-full border border-[#14301F]/15 px-6 py-2.5 text-sm font-semibold text-[#14301F] hover:bg-white"
          >
            My Orders
          </Link>
        </div>
      </div>
    </main>
  )
}
