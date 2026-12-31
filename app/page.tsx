import { Instrument_Serif } from "next/font/google"

import { Hero } from "@/components/home/hero"
import { FeaturedListings } from "@/components/home/featured-listings"
import { MarketplaceSections } from "@/components/home/marketplace-sections"
import type { Category } from "@/lib/server-api"

const displaySerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
})

const apiUrl = process.env.NEXT_PUBLIC_SERVER_API_URL ?? "http://localhost:5000"

async function readApi<T>(path: string): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, { cache: "no-store" })
  if (!response.ok) throw new Error(`Marketplace request failed with status ${response.status}`)
  const result = (await response.json()) as { data?: T }
  if (!result.data) throw new Error("Marketplace returned an unexpected response.")
  return result.data
}

export default async function Page() {
  let categories: Category[] = []
  let categoryError = false

  try {
    const result = await readApi<{ categories?: Category[] }>("/category")
    categories = (result.categories ?? []).filter((category) => category.isActive !== false)
  } catch {
    categoryError = true
  }

  return (
    <main className={displaySerif.variable}>
      <Hero />
      <FeaturedListings categories={categories} />
      <MarketplaceSections categories={categories} categoryError={categoryError} />
    </main>
  )
}