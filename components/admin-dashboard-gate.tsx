"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"

type SessionUser = {
  role?: string | null
}

export function AdminDashboardGate({ children }: { children: ReactNode }) {
  const { data, isPending, error } = authClient.useSession()
  const user = data?.user as SessionUser | undefined

  if (isPending) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
    )
  }

  if (error || !user || user.role !== "admin") {
    return (
      <div className="p-8">
        <p className="text-sm text-[#14301F]/70">
          Please log in with an admin account to access this page.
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

  return <>{children}</>
}
