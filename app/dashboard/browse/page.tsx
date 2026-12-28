import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Browse Listings | Bechedaw.com",
}

export default function DashboardBrowsePage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold text-[#14301F]">Browse Listings</h1>
      <p className="mt-4 text-sm leading-relaxed text-[#14301F]/70">
        Browsing listings is coming soon.
      </p>
    </div>
  )
}
