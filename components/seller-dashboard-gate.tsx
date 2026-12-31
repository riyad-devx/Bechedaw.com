"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"

type SessionUser = {
  role?: string | null
  sellerStatus?: string | null
}

export function SellerDashboardGate({ children }: { children: ReactNode }) {
  const { data, isPending, error } = authClient.useSession()
  const user = data?.user as SessionUser | undefined

  if (isPending) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
    )
  }

  if (error || !user) {
    return (
      <div className="p-8">
        <p className="text-sm text-[#14301F]/70">
          Please log in to access this page.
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

  if (user.role !== "seller") {
    return (
      <div className="p-8">
        <p className="text-sm text-[#14301F]/70">
          This area is for sellers only.
        </p>
        <Link
          href="/dashboard/user"
          className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
        >
          Go to User Dashboard
        </Link>
      </div>
    )
  }

  if (user.sellerStatus !== "approved") {
    const rejected = user.sellerStatus === "rejected"
    return (
      <div className="p-8">
        <h1 className="text-2xl font-semibold text-[#14301F]">
          {rejected
            ? "Seller application not approved"
            : "Seller application pending"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#14301F]/70">
          {rejected
            ? "Your seller application was not approved. You can keep using buyer features from your user dashboard."
            : "Your seller application is pending Admin approval. Seller Dashboard access is locked until approved."}
        </p>
        <Link
          href="/dashboard/user"
          className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
        >
          Go to User Dashboard
        </Link>
      </div>
    )
  }

  return <>{children}</>
}
