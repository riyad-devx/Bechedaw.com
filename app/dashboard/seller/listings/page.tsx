import type { Metadata } from "next"

import { SellerDashboardGate } from "@/components/seller-dashboard-gate"

export const metadata: Metadata = {
  title: "My Listings | Bechedaw.com",
}

export default function SellerListingsPage() {
  return (
    <SellerDashboardGate>
      <div className="p-8">
        <h1 className="text-3xl font-semibold text-[#14301F]">My Listings</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#14301F]/70">
          Listing management is coming soon.
        </p>
      </div>
    </SellerDashboardGate>
  )
}
