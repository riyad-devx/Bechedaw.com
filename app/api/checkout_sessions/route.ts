import { NextResponse } from "next/server"

/**
 * Legacy Stripe Checkout Session endpoint.
 *
 * Marketplace checkout now goes through the Express Server
 * (`POST /payment/checkout`), which requires authentication and reads the
 * authoritative listing price from MongoDB. This route is intentionally
 * retired so it cannot create unauthenticated Stripe sessions or expose raw
 * upstream error messages.
 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        "This checkout endpoint has been retired. Please start checkout from a listing page.",
    },
    { status: 410 }
  )
}
