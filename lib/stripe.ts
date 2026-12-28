import 'server-only'

import Stripe from 'stripe'

const secretKey = process.env.STRIPE_SECRET_KEY

if (!secretKey) {
  throw new Error('STRIPE_SECRET_KEY is required for checkout.')
}

export const stripe = new Stripe(secretKey)
