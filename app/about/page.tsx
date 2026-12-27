import Link from "next/link"
import { BadgeCheck, CircleCheck, HandHeart } from "lucide-react"

export default function AboutPage() {
  return (
    <main className="min-h-[70vh] bg-[#F7F3EA] px-4 py-14 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-5xl">
        <p className="text-sm font-medium text-[#55745D]">About Bechedaw.com</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight text-[#14301F] sm:text-5xl">A community marketplace for useful pre-owned goods.</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[#14301F]/75">Bechedaw.com helps people browse and sell pre-owned items through approved seller accounts and admin-reviewed listings.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { icon: BadgeCheck, title: "Seller approval", text: "Seller applications are reviewed before seller-only tools become available." },
            { icon: CircleCheck, title: "Listing review", text: "New listings go through moderation before they appear in public browsing." },
            { icon: HandHeart, title: "Community reviews", text: "Buyers can review eligible orders after delivery." },
          ].map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-3xl border border-[#14301F]/10 bg-white p-5">
              <Icon aria-hidden="true" className="size-5 text-[#31573F]" />
              <h2 className="mt-4 font-semibold text-[#14301F]">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#14301F]/70">{text}</p>
            </article>
          ))}
        </div>
        <Link href="/browse" className="mt-8 inline-flex rounded-full bg-[#1F4630] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14301F]">Explore listings</Link>
      </section>
    </main>
  )
}
