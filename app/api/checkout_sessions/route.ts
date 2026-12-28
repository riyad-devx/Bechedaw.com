import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { stripe } from '../../../lib/stripe'

export async function POST() {
  try {
    const headersList = await headers()
    const origin = headersList.get('origin') ?? process.env.BETTER_AUTH_URL
    const priceId = process.env.STRIPE_PREMIUM_PRICE_ID
    if (!origin || !priceId) {
      return NextResponse.json(
        { error: 'Checkout is not configured.' },
        { status: 503 },
      )
    }

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/dashboard/user?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard/user?checkout=cancelled`,
    });
    if (!session.url) {
      return NextResponse.json({ error: 'Stripe did not return a checkout URL.' }, { status: 502 })
    }
    return NextResponse.redirect(session.url, 303)
  } catch {
    return NextResponse.json(
      { error: 'Checkout could not be created. Please try again.' },
      { status: 500 }
    )
  }
}
