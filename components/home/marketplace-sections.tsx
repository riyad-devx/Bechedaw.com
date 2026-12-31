import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  HeartHandshake,
  Package,
  ShieldCheck,
  Sparkles,
  Star,
  UserPlus,
} from "lucide-react"

import { CategoryImage } from "@/components/category-image"
import type { Category } from "@/lib/server-api"

type MarketplaceSectionsProps = {
  categories: Category[]
  categoryError: boolean
}

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your account as a Buyer or Seller.",
    text: "Register as a buyer, or apply to become a seller and start selling.",
  },
  {
    icon: Package,
    title: "List your product or browse listings.",
    text: "Showcase your pre-owned items or discover what others are offering.",
  },
  {
    icon: CreditCard,
    title: "Complete a secure transaction.",
    text: "Pay through a verified checkout and track every order.",
  },
  {
    icon: Star,
    title: "Receive your product and leave a review.",
    text: "Rate the transaction and help the community make better choices.",
  },
]

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    text: "Seller accounts are verified and approved by admins.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    text: "New listings are reviewed before they go live.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    text: "Transactions run through a secure, server-verified checkout.",
  },
  {
    icon: HeartHandshake,
    title: "Community Reviews",
    text: "Buyers and sellers share honest reviews after transactions.",
  },
  {
    icon: Sparkles,
    title: "AI Shopping Assistant",
    text: "Ask Bechedaw Assistant for product help and platform guidance.",
  },
]

export function MarketplaceSections({ categories, categoryError }: MarketplaceSectionsProps) {
  return (
    <>
      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="categories-title">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-medium text-[#55745D]">Shop by category</p>
          <h2 id="categories-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">Find your next useful thing</h2>
          {categoryError ? (
            <p role="alert" className="mt-6 text-sm text-[#8A2F1F]">Categories could not be loaded right now.</p>
          ) : categories.length ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 12).map((category) => {
                const id = category._id ?? category.id
                return (
                  <Link
                    key={id ?? category.name}
                    href={`/browse?categoryId=${encodeURIComponent(id ?? "")}`}
                    className="group block overflow-hidden rounded-3xl border border-[#14301F]/10 bg-white shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-[#31573F]/35 hover:shadow-[0_26px_54px_-30px_rgba(20,48,31,0.5)]"
                  >
                    <CategoryImage category={category} className="rounded-none border-b border-[#14301F]/10" />
                    <div className="p-5">
                      <h3 className="font-semibold text-[#14301F]">{category.name || "Category"}</h3>
                      {category.description && <p className="mt-1 line-clamp-1 text-sm text-[#14301F]/60">{category.description}</p>}
                      <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F4630]">
                        Browse category
                        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </p>
                    </div>
                  </Link>
                )
              })}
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
            {STEPS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-2xl border border-[#14301F]/10 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#31573F]/35 hover:shadow-[0_18px_40px_-28px_rgba(20,48,31,0.5)]"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-[#E9EFDF] text-[#31573F]">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-[#14301F]">{title}</p>
                <p className="mt-1.5 text-sm leading-6 text-[#14301F]/65">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-[#14301F]/10 bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="why-title">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-medium text-[#55745D]">Built for community exchange</p>
          <h2 id="why-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">Why Choose Bechedaw.com?</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-2xl border border-[#14301F]/10 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#31573F]/35 hover:shadow-[0_18px_40px_-28px_rgba(20,48,31,0.5)]"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-[#E9EFDF] text-[#31573F]">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold text-[#14301F]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#14301F]/70">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#14301F]/10 bg-white px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#14301F]">Give something useful a new home</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#14301F]/70">Apply to sell, then share your listing with the Bechedaw community after approval.</p>
          <Link href="/register" className="mt-6 inline-flex rounded-full bg-[#14301F] px-5 py-3 text-sm font-semibold text-[#F7F3EA] transition-colors hover:bg-[#1F4630]">Start selling</Link>
        </div>
      </section>
    </>
  )
}
