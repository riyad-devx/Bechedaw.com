import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react"

import type { Category, Listing } from "@/lib/server-api"

type MarketplaceSectionsProps = {
  featuredListings: Listing[]
  categories: Category[]
  featuredError: boolean
  categoryError: boolean
}

function ListingCard({ listing }: { listing: Listing }) {
  const id = listing._id ?? listing.id
  const image = Array.isArray(listing.images)
    ? listing.images.find((value): value is string => typeof value === "string")
    : typeof listing.images === "string"
      ? listing.images
      : null

  return (
    <article className="overflow-hidden rounded-3xl border border-[#14301F]/10 bg-white">
      <div className="relative aspect-[4/3] bg-[#E9EDB9]">
        {image && (
          <Image
            src={image}
            alt={listing.title || "Featured pre-owned listing"}
            fill
            unoptimized
            sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 92vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 font-semibold text-[#14301F]">{listing.title || "Marketplace listing"}</h3>
          <span className="shrink-0 text-sm font-semibold text-[#1F4630]">
            ৳{typeof listing.price === "number" ? listing.price.toLocaleString("en-US") : "—"}
          </span>
        </div>
        <p className="mt-2 text-sm text-[#14301F]/65">
          {[listing.condition, listing.location].filter(Boolean).join(" · ") || "Approved listing"}
        </p>
        {id && (
          <Link href={`/listing/${id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#1F4630] hover:underline">
            View details <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
    </article>
  )
}

export function MarketplaceSections({
  featuredListings,
  categories,
  featuredError,
  categoryError,
}: MarketplaceSectionsProps) {
  return (
    <>
      <section className="bg-[#FBF8F1] px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="featured-title">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#55745D]">Picked from approved listings</p>
              <h2 id="featured-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">Featured finds</h2>
            </div>
            <Link href="/browse" className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/15 px-4 py-2 text-sm font-semibold text-[#14301F] hover:bg-white">
              Browse all <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          {featuredError ? (
            <p role="alert" className="mt-8 rounded-2xl border border-[#8A2F1F]/15 bg-white p-5 text-sm text-[#8A2F1F]">Featured listings could not be loaded. Please try the Browse page again later.</p>
          ) : featuredListings.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredListings.slice(0, 6).map((listing) => <ListingCard key={listing._id ?? listing.id} listing={listing} />)}
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-[#14301F]/20 bg-white p-8 text-sm text-[#14301F]/70">No approved featured listings are available yet.</p>
          )}
        </div>
      </section>

      <section className="bg-[#F7F3EA] px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="categories-title">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-medium text-[#55745D]">Shop by category</p>
          <h2 id="categories-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">Find your next useful thing</h2>
          {categoryError ? (
            <p role="alert" className="mt-6 text-sm text-[#8A2F1F]">Categories could not be loaded right now.</p>
          ) : categories.length ? (
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 12).map((category) => (
                <Link key={category._id ?? category.id ?? category.name} href={`/browse?categoryId=${encodeURIComponent(category._id ?? category.id ?? "")}`} className="group flex min-h-24 items-center justify-between rounded-2xl border border-[#14301F]/10 bg-white px-5 py-4 transition-colors hover:border-[#31573F]/35 hover:bg-[#FDFCF8]">
                  <div>
                    <h3 className="font-semibold text-[#14301F]">{category.name || "Category"}</h3>
                    {category.description && <p className="mt-1 line-clamp-1 text-sm text-[#14301F]/60">{category.description}</p>}
                  </div>
                  <ArrowRight aria-hidden="true" className="size-4 text-[#55745D] transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-[#14301F]/70">Categories will appear here when they are available.</p>
          )}
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="how-title">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-medium text-[#55745D]">Simple from start to finish</p>
          <h2 id="how-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">How Bechedaw works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {["Create an account", "List an item or browse", "Complete a secure transaction", "Receive it and leave a review"].map((step, index) => (
              <li key={step} className="rounded-2xl border border-[#14301F]/10 bg-[#FBF8F1] p-5">
                <span className="text-sm font-semibold text-[#55745D]">0{index + 1}</span>
                <p className="mt-3 font-medium text-[#14301F]">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-[#E9EDB9]/45 px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="why-title">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-medium text-[#55745D]">Built for community exchange</p>
          <h2 id="why-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">Buy with more confidence</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: BadgeCheck, title: "Verified sellers", text: "Seller accounts go through an admin approval step." },
              { icon: ShieldCheck, title: "Moderated listings", text: "New listings are reviewed before public browsing." },
              { icon: HeartHandshake, title: "Community reviews", text: "Buyers can review eligible delivered orders." },
              { icon: Sparkles, title: "Bechedaw Assistant", text: "Ask for help finding items and understanding the marketplace." },
            ].map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-[#14301F]/10 bg-white p-5">
                <Icon aria-hidden="true" className="size-5 text-[#31573F]" />
                <h3 className="mt-4 font-semibold text-[#14301F]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#14301F]/70">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#14301F] px-4 py-16 text-center text-[#F7F3EA] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-semibold tracking-tight">Give something useful a new home</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/75">Apply to sell, then share your listing with the Bechedaw community after approval.</p>
          <Link href="/register" className="mt-6 inline-flex rounded-full bg-[#E9EDB9] px-5 py-3 text-sm font-semibold text-[#14301F] hover:bg-white">Start selling</Link>
        </div>
      </section>
    </>
  )
}
