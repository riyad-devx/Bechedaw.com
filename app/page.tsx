import { Instrument_Serif } from "next/font/google"

import { Hero } from "@/components/home/hero"
import { MarketplaceSections } from "@/components/home/marketplace-sections"
import type { Category, Listing } from "@/lib/server-api"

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
  const [featuredResult, categoryResult] = await Promise.allSettled([
    readApi<{ listings?: Listing[] }>("/api/listing?featured=true&limit=6"),
    readApi<{ categories?: Category[] }>("/api/category"),
  ])
  const featuredListings = featuredResult.status === "fulfilled" ? featuredResult.value.listings ?? [] : []
  const categories = categoryResult.status === "fulfilled" ? categoryResult.value.categories ?? [] : []

  return (
    <main className={displaySerif.variable}>
      <Hero />
      <MarketplaceSections
        featuredListings={featuredListings}
        categories={categories.filter((category) => category.isActive !== false)}
        featuredError={featuredResult.status === "rejected"}
        categoryError={categoryResult.status === "rejected"}
      />
    </main>
  )
}
