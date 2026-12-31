"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"

type SessionUser = {
  role?: string | null
  sellerStatus?: string | null
}

export function UserDashboardGate({ children }: { children: ReactNode }) {
  const { data, isPending } = authClient.useSession()
  const user = data?.user as SessionUser | undefined

  if (isPending) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
    )
  }

  if (!user) {
    return (
      <div className="p-8">
        <p className="text-sm text-[#14301F]/70">
          Please log in as a buyer to access this page.
        </p>
        <Link
          href="/login"
          className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
        >
          Log in
        </Link>
      </div>
    )
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="p-8">
        <p className="text-sm text-[#14301F]/70">
          Sellers should use the Seller Dashboard. <Link
            href="/dashboard/seller"
            className="underline text-[#14301F] font-medium"
          >
            Go to Seller Dashboard
          </Link>
        </p>
      </div>
    )
  }

  // Buyers and pending/rejected seller applicants have buyer-level access.
  if (user.role !== "user" && user.role !== "seller") {
    return (
      <div className="p-8">
        <p className="text-sm text-[#14301F]/70">
          Please log in as a buyer to access this page.
        </p>
        <Link
          href="/login"
          className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
        >
          Log in
        </Link>
      </div>
    )
  }

  return <div>{children}</div>
}
